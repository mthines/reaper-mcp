#!/usr/bin/env node
// Fetch data through the GitHub API; never check out or execute a contribution PR.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publishContributions, readContributions } from './publish-plugin-contributions.mjs';

const REPO = 'mthines/reaper-mcp';
const here = dirname(fileURLToPath(import.meta.url));
const command = (bin, args) => execFileSync(bin, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 10 * 1024 * 1024 });

export async function migratePr(reference, { publish = false, expectedHead, run = command, outDir, ...options } = {}) {
  const match = String(reference).match(/^(?:#?([1-9]\d*)|https:\/\/github\.com\/mthines\/reaper-mcp\/pull\/([1-9]\d*))$/);
  if (!match) throw new Error('Supply a positive PR number or a mthines/reaper-mcp PR URL.');
  const pr = Number(match[1] ?? match[2]);
  if (!Number.isSafeInteger(pr)) throw new Error('PR number is too large.');
  const github = path => JSON.parse(run('gh', ['api', '--paginate', '--slurp', path]));
  const info = () => github(`repos/${REPO}/pulls/${pr}`).flat()[0];
  const sourcePr = info();
  const head = sourcePr.head.sha;
  if (publish && !expectedHead) throw new Error('--publish requires --expected-head from the validation result.');
  if (expectedHead && head !== expectedHead) throw new Error('PR head changed. Validate again and approve the new head.');
  const assertHead = async () => {
    if (info().head.sha !== head) throw new Error('PR head changed. Stop and validate the new head before publishing.');
  };
  const commits = github(`repos/${REPO}/pulls/${pr}/commits`).flat();
  if (!commits[0]?.sha || !sourcePr.head.repo?.full_name || !sourcePr.user?.login) throw new Error('GitHub did not return contribution provenance.');
  if (!outDir) {
    const scratch = resolve('.amp/in/orb-backup/plugin-pr-migration');
    mkdirSync(scratch, { recursive: true });
    outDir = mkdtempSync(join(scratch, `${pr}-`));
  }
  const files = run('bash', [join(here, 'fetch-pr-contributions.sh'), REPO, String(pr), head, outDir]).trim().split('\n').filter(Boolean);
  await assertHead();
  const records = readContributions(files, {
    repo: REPO, pr, head, author: sourcePr.user.login, authorUrl: sourcePr.user.html_url,
    originalCommit: commits[0].sha, originalRepo: sourcePr.head.repo.full_name,
  });
  const conflictsFile = join(outDir, 'conflicts.json');
  const result = await publishContributions(records, { ...options, publish, beforeWrite: assertHead, conflictsFile });
  await assertHead();
  return { pr, head, author: sourcePr.user.login, ...result, ...(result.conflicts ? { conflictsFile } : {}) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('Usage: node scripts/migrate-plugin-pr.mjs <PR number|PR URL> [--publish --expected-head <SHA>]\nValidation only by default. Publication needs LOREKIT_PUBLISH_TOKEN; no PR is commented on, closed or merged.');
  } else {
    try {
      const reference = args.shift();
      let publish = false;
      let expectedHead;
      while (args.length) {
        const flag = args.shift();
        if (flag === '--publish') publish = true;
        else if (flag === '--expected-head' && /^[a-f0-9]{40}$/.test(args[0] ?? '')) expectedHead = args.shift();
        else throw new Error(`Unknown or invalid option: ${flag}. Run with --help.`);
      }
      const result = await migratePr(reference, { publish, expectedHead });
      console.log(`${publish ? 'Published and verified' : 'Validation only'}: ${JSON.stringify(result)}`);
      // 3: done, but conflicts or stale records are waiting for a decision (see conflicts.json)
      if (result.conflicts || result.stale.length) process.exitCode = 3;
    } catch (error) {
      console.error(`Migration stopped: ${error.message}${error.stderr ? `\n${String(error.stderr).trim()}` : ''}`);
      process.exitCode = 1;
    }
  }
}
