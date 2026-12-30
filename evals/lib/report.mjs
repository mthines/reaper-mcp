// Raw runs → numbers and verdicts. Pure, so --verify can recompute a committed report without REAPER or a model.

import { compare, mean, sd } from './stats.mjs';

const round = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : String(x));

export function buildReport(spec, runs) {
  const arms = spec.arms.map((a) => a.id).filter((id) => runs.some((r) => r.arm === id));
  const of = (arm) => runs.filter((r) => r.arm === arm && r.ok).sort((a, b) => a.run - b.run);
  const values = (measure, arm) => of(arm).map((r) => measure.of(r.output, r));

  const report = { case: spec.name, arms: {}, expectations: [], judge: null };
  for (const arm of arms) {
    report.arms[arm] = {
      runs: of(arm).length,
      failedRuns: runs.filter((r) => r.arm === arm && !r.ok).length,
      measures: Object.fromEntries(spec.measures.map((m) => {
        const xs = values(m, arm);
        return [m.id, { mean: round(mean(xs)), sd: round(sd(xs)), values: xs.map(round) }];
      })),
      checks: Object.fromEntries((spec.checks ?? []).map((c) =>
        [c.id, `${of(arm).filter((r) => c.of(r.output, r)).length}/${of(arm).length}`])),
    };
  }
  for (const e of spec.expectations) {
    if (!arms.includes(e.arm) || !arms.includes(e.against)) continue;
    const measure = spec.measures.find((m) => m.id === e.measure);
    const c = compare(values(measure, e.arm), values(measure, e.against), e.direction);
    report.expectations.push({ ...e, mean: round(c.mean), againstMean: round(c.againstMean), d: round(c.d), p: round(c.p), verdict: c.verdict });
  }
  if (spec.judge) {
    report.judge = Object.fromEntries(arms.map((arm) => {
      const picks = {};
      for (const r of of(arm)) for (const pick of r.judge ?? []) picks[pick] = (picks[pick] ?? 0) + 1;
      // A part's verdict is the pick most of its votes agree on
      const parts = {};
      for (const r of of(arm)) {
        if (!r.judge?.length) continue;
        const count = (x) => r.judge.filter((p) => p === x).length;
        const top = [...r.judge].sort((a, b) => count(b) - count(a))[0];
        const verdict = count(top) * 2 > r.judge.length ? top : 'split';
        parts[verdict] = (parts[verdict] ?? 0) + 1;
      }
      return [arm, { parts, votes: picks, expected: spec.judge.expected[arm] ?? null }];
    }));
  }
  return report;
}

export function toMarkdown(spec, report) {
  const arms = Object.keys(report.arms);
  const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
  const out = [`# ${spec.name}`, '', spec.description, '',
    '## Measures per arm (mean ± sd between runs)', '',
    table(['Measure', ...arms.map((a) => `${a} (n=${report.arms[a].runs})`)],
      spec.measures.map((m) => [m.label, ...arms.map((a) => `${report.arms[a].measures[m.id].mean} ± ${report.arms[a].measures[m.id].sd}`)])),
    '', '## Preregistered expectations', '',
    'A difference counts when |d| ≥ 1 (larger than the pooled run-to-run sd) and the exact permutation p < 0.05.', '',
    table(['Arm vs', 'Measure', 'Expected', 'Means', 'd', 'p', 'Verdict'], report.expectations.map((e) =>
      [`${e.arm} vs ${e.against}`, e.measure, e.direction, `${e.mean} vs ${e.againstMean}`, e.d, e.p, e.verdict])),
  ];
  if (spec.checks?.length) {
    out.push('', '## Per-run checks (runs passing)', '',
      table(['Check', ...arms], spec.checks.map((c) => [c.label, ...arms.map((a) => report.arms[a].checks[c.id])])));
  }
  if (report.judge) {
    out.push('', '## Blind judge (parts per pick, majority of votes)', '',
      table(['Arm', 'Expected', 'Picks'], arms.map((a) => [a, report.judge[a].expected ?? '—',
        Object.entries(report.judge[a].parts).map(([k, v]) => `${k}: ${v}`).join(', ') || '—'])));
  }
  const failed = arms.filter((a) => report.arms[a].failedRuns);
  if (failed.length) out.push('', `Failed runs: ${failed.map((a) => `${a} ${report.arms[a].failedRuns}`).join(', ')}.`);
  return `${out.join('\n')}\n`;
}
