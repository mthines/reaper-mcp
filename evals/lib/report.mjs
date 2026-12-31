// Raw runs → numbers and verdicts. Pure, so --verify can recompute a committed report without REAPER or a model.

import { compare, mean, sd } from './stats.mjs';

const round = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : String(x));

/**
 * Whether a target was met because of the influence: in range in 3 of 4 runs where the baseline was not
 * ("followed"), in range without it too ("default"), met without it but in range in 1 of 4 runs or fewer
 * with it ("lost"), in range in 1 of 4 runs or fewer and not met without it either ("ignored").
 */
function targetVerdict(judged, baseline) {
  if (!judged) return 'not run';
  if (!baseline) return 'no baseline';
  if (baseline?.inRange >= 0.75) {
    if (judged.inRange >= 0.75) return 'default';
    return judged.inRange <= 0.25 ? 'lost' : 'partly';
  }
  if (judged.inRange >= 0.75) return 'followed';
  return judged.inRange <= 0.25 ? 'ignored' : 'partly';
}

export function buildReport(spec, runs) {
  const arms = spec.arms.map((a) => a.id).filter((id) => runs.some((r) => r.arm === id));
  const of = (arm) => runs.filter((r) => r.arm === arm && r.ok).sort((a, b) => a.run - b.run);
  // A run a measure has no figure for (undefined) is left out of that measure, not counted as a miss
  const values = (measure, arm) => of(arm).map((r) => measure.of(r.output, r)).filter((x) => x !== undefined);

  const report = { case: spec.name, arms: {}, expectations: [], judges: null, targets: null };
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
  if (spec.judges) {
    report.judges = Object.fromEntries(spec.judges.map((j) => [j.id, Object.fromEntries(arms.map((arm) => {
      const picks = {};
      // A part's verdict is the pick most of its votes agree on
      const parts = {};
      for (const r of of(arm)) {
        const votes = r.judges?.[j.id];
        if (!votes?.length) continue;
        for (const pick of votes) picks[pick] = (picks[pick] ?? 0) + 1;
        const count = (x) => votes.filter((p) => p === x).length;
        const top = [...votes].sort((a, b) => count(b) - count(a))[0];
        const verdict = count(top) * 2 > votes.length ? top : 'split';
        parts[verdict] = (parts[verdict] ?? 0) + 1;
      }
      return [arm, { parts, votes: picks, expected: j.expected[arm] ?? null }];
    }))]));
  }
  if (spec.targets) {
    report.targets = spec.targets.map((t) => ({
      id: t.id,
      rows: t.rows.map((row) => {
        const measure = spec.measures.find((m) => m.id === row.measure);
        if (!measure) throw new Error(`${t.id}: no measure "${row.measure}" for its target`);
        const [low, high] = row.range;
        const columns = Object.fromEntries(t.columns.filter((c) => arms.includes(c.arm)).map((c) => {
          const xs = values(measure, c.arm);
          const inRange = xs.filter((x) => x >= low - 1e-9 && x <= high + 1e-9).length;
          return [c.label, { mean: round(mean(xs)), inRange: xs.length ? round(inRange / xs.length) : 0 }];
        }));
        return { ...row, columns, verdict: targetVerdict(columns[t.judged], columns[t.baseline]) };
      }),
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
  for (const j of spec.judges ?? []) {
    out.push('', `## Blind judge: ${j.label} (parts per pick, majority of ${j.votes} votes)`, '',
      table(['Arm', 'Expected', 'Picks'], arms.map((a) => [a, report.judges[j.id][a].expected ?? '—',
        Object.entries(report.judges[j.id][a].parts).map(([k, v]) => `${k}: ${v}`).join(', ') || '—'])));
  }
  for (const t of report.targets ?? []) {
    const declared = spec.targets.find((x) => x.id === t.id);
    const labels = declared.columns.map((c) => c.label).filter((l) => t.rows[0]?.columns[l]);
    const counts = {};
    for (const r of t.rows) counts[r.verdict] = (counts[r.verdict] ?? 0) + 1;
    out.push('', `## ${t.id}: target against result`, '',
      `Mean, and the share of runs in range. Verdicts on \`${declared.judged}\` against \`${declared.baseline}\`: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')}.`, '',
      table(['Characteristic', 'Target', 'Source', ...labels, 'Verdict'], t.rows.map((r) =>
        [`\`${r.measure}\``, `${r.range[0]}..${r.range[1]}`, r.evidence, ...labels.map((l) => `${r.columns[l].mean} (${Math.round(r.columns[l].inRange * 100)}%)`), r.verdict])));
  }
  const failed = arms.filter((a) => report.arms[a].failedRuns);
  if (failed.length) out.push('', `Failed runs: ${failed.map((a) => `${a} ${report.arms[a].failedRuns}`).join(', ')}.`);
  return `${out.join('\n')}\n`;
}
