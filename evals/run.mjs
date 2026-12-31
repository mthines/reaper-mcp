#!/usr/bin/env node
// Runs one eval case against a live REAPER. See README.md.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { repoRoot, runAgent } from './lib/agent.mjs';
import { buildReport, toMarkdown } from './lib/report.mjs';

const { values: opts, positionals: [name] } = parseArgs({
  allowPositionals: true,
  options: {
    runs: { type: 'string' }, arms: { type: 'string' }, model: { type: 'string' }, out: { type: 'string' },
    records: { type: 'boolean' }, report: { type: 'boolean' }, verify: { type: 'boolean' },
  },
});
if (!name) {
  console.error('usage: node evals/run.mjs <case> [--runs n] [--arms a,b] [--model id] [--out dir] [--records | --report | --verify]');
  process.exit(2);
}
const caseDir = fileURLToPath(new URL(`./${name}/`, import.meta.url));
const spec = await (await import(pathToFileURL(join(caseDir, 'case.mjs')).href)).default(caseDir);
const out = opts.out ?? join(caseDir, 'results');
const rawDir = join(out, 'raw');
const readRuns = () => (existsSync(rawDir) ? readdirSync(rawDir).filter((f) => f.endsWith('.json')).sort()
  .map((f) => JSON.parse(readFileSync(join(rawDir, f), 'utf-8'))) : []);

// Memory reads, grids and file reads are looked at afterwards; other inputs are noise
const compactCall = ({ name: tool, input }) => (/memory_|builtin_knowledge|drum_grid|^(Read|Glob|Grep)$/.test(tool) ? { name: tool, input } : { name: tool });

if (opts.records) {
  // Make the case's fixtures with the skill under test, web research included
  for (const source of spec.recordSources) {
    const res = await runAgent({ prompt: source.prompt, model: opts.model ?? spec.model, web: true, timeoutMs: 900_000 });
    if (!res.ok) throw new Error(res.error);
    const dir = join(caseDir, 'fixtures/records', source.name);
    rmSync(dir, { recursive: true, force: true });
    cpSync(res.store, dir, { recursive: true });
    console.log(`${source.name}: $${res.costUsd.toFixed(2)}\n${res.text}\n`);
    res.cleanup();
  }
  process.exit(0);
}

if (opts.verify) {
  const committed = JSON.parse(readFileSync(join(out, 'report.json'), 'utf-8'));
  const runs = readRuns();
  const problems = [];
  if (!isDeepStrictEqual(JSON.parse(JSON.stringify(buildReport(spec, runs))), committed)) problems.push('report.json differs from what the raw runs give');
  for (const arm of spec.arms.filter((a) => !a.optional)) {
    const n = runs.filter((r) => r.arm === arm.id && r.ok).length;
    if (n < spec.minRuns) problems.push(`${arm.id}: ${n} runs, needs ${spec.minRuns}`);
  }
  console.log(problems.length ? problems.join('\n') : `verified: ${runs.length} runs give the committed report`);
  process.exit(problems.length ? 1 : 0);
}

if (!opts.report) {
  const { connectReaper } = await import('./lib/reaper.mjs');
  const { judge } = await import('./lib/judge.mjs');
  const reaper = await connectReaper();
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot }).toString().trim();
  const arms = opts.arms ? spec.arms.filter((a) => opts.arms.split(',').includes(a.id)) : spec.arms.filter((a) => !a.optional);
  const count = Number(opts.runs ?? spec.runs);
  mkdirSync(rawDir, { recursive: true });
  // Round-robin over the arms, so drift over the session hits every arm alike
  for (let run = 1; run <= count; run++) {
    for (const arm of arms) {
      const file = join(rawDir, `${arm.id}-${run}.json`);
      if (existsSync(file)) continue;
      await spec.setup(reaper);
      const res = await runAgent({
        prompt: arm.prompt, model: opts.model ?? spec.model, timeoutMs: spec.timeoutMs,
        records: (arm.records ?? []).map((r) => join(caseDir, 'fixtures/records', r)),
        disallowedTools: arm.disallowedTools,
      });
      const record = {
        arm: arm.id, run, ok: res.ok, error: res.error, model: opts.model ?? spec.model, commit, prompt: arm.prompt,
        costUsd: res.costUsd, turns: res.turns, text: res.text,
        toolCalls: res.toolCalls.map(compactCall),
        output: await spec.collect(reaper),
      };
      res.cleanup();
      if (record.ok && spec.judges) {
        record.judges = {};
        for (const j of spec.judges) {
          record.judges[j.id] = [];
          for (let vote = 0; vote < j.votes; vote++) {
            record.judges[j.id].push(await judge({
              model: j.model, question: j.question, material: j.render(record.output),
              options: j.options, seed: run * 31 + vote * 7 + arm.id.length,
            }));
          }
        }
      }
      // One line per run, so a committed set stays small enough to review and to diff on GitHub
      writeFileSync(file, `${JSON.stringify(record)}\n`);
      console.log(`${arm.id} #${run}: ${record.ok ? 'ok' : record.error} $${res.costUsd.toFixed(2)} ${res.turns} turns ` +
        spec.measures.map((m) => `${m.id}=${Math.round(m.of(record.output, record) * 100) / 100}`).join(' ') +
        Object.entries(record.judges ?? {}).map(([id, picks]) => ` ${id}=${picks.join(',')}`).join(''));
    }
  }
  await reaper.close();
}

const report = buildReport(spec, readRuns());
writeFileSync(join(out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
writeFileSync(join(out, 'report.md'), toMarkdown(spec, report));
console.log(`\n${toMarkdown(spec, report)}\nWritten to ${relative(repoRoot, out)}`);
