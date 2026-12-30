// Comparing one measure between two arms of a few runs each. No dependencies.

export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Sample standard deviation: the normal run-to-run variation of one arm */
export function sd(xs) {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}

/** Cohen's d with the pooled sd; ±Infinity when neither arm varies but the means differ */
export function cohensD(a, b) {
  const diff = mean(a) - mean(b);
  const pooled = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2));
  if (pooled === 0) return diff === 0 ? 0 : Math.sign(diff) * Infinity;
  return diff / pooled;
}

/** Exact two-sided permutation test on the difference of means */
export function permutationP(a, b) {
  const all = [...a, ...b];
  const total = all.reduce((s, x) => s + x, 0);
  const observed = Math.abs(mean(a) - mean(b));
  let extreme = 0;
  let count = 0;
  const pick = (from, left, sum) => {
    if (left === 0) {
      count++;
      if (Math.abs(sum / a.length - (total - sum) / b.length) >= observed - 1e-9) extreme++;
      return;
    }
    for (let i = from; i <= all.length - left; i++) pick(i + 1, left - 1, sum + all[i]);
  };
  pick(0, a.length, 0);
  return extreme / count;
}

/**
 * One preregistered expectation, `arm` against `against`: direction '>' or '<', or 'same' (no difference expected).
 * A difference counts only when it is larger than the run-to-run variation: |d| >= 1 and permutation p < 0.05.
 * An arm with no values fails, `same` included: nothing was compared.
 */
export function compare(a, b, direction) {
  if (!a.length || !b.length) {
    return { mean: mean(a), sd: sd(a), againstMean: mean(b), againstSd: sd(b), d: NaN, p: NaN, separated: false, verdict: 'FAIL: no data' };
  }
  const d = cohensD(a, b);
  const p = permutationP(a, b);
  const separated = p < 0.05 && Math.abs(d) >= 1;
  const sign = Math.sign(mean(a) - mean(b));
  let verdict;
  if (direction === 'same') verdict = separated ? 'FAIL: differs' : 'pass: no clear difference';
  else if (sign === 0 || sign !== (direction === '>' ? 1 : -1)) verdict = separated ? 'FAIL: opposite' : 'FAIL: not in the expected direction';
  else verdict = separated ? 'pass' : 'WEAK: expected direction, within run-to-run variation';
  return { mean: mean(a), sd: sd(a), againstMean: mean(b), againstSd: sd(b), d, p, separated, verdict };
}
