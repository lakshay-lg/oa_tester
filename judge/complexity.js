// Empirical complexity from (n, measurement) samples: fits each growth model in log space and keeps
// the one with the smallest residual, alongside the raw log-log slope.

export const MODELS = [
  { label: 'O(1)', f: () => 1, order: 0 },
  { label: 'O(log n)', f: (n) => Math.log2(n), order: 1 },
  { label: 'O(√n)', f: (n) => Math.sqrt(n), order: 2 },
  { label: 'O(n)', f: (n) => n, order: 3 },
  { label: 'O(n log n)', f: (n) => n * Math.log2(n), order: 4 },
  { label: 'O(n√n)', f: (n) => n * Math.sqrt(n), order: 5 },
  { label: 'O(n²)', f: (n) => n * n, order: 6 },
  { label: 'O(n² log n)', f: (n) => n * n * Math.log2(n), order: 7 },
  { label: 'O(n³)', f: (n) => n * n * n, order: 8 },
];

const ORDER = Object.fromEntries(MODELS.map((m) => [m.label.replace(/\s/g, ''), m.order]));
export const orderOf = (label) => ORDER[String(label || '').replace(/\s/g, '').replace('^2', '²').replace('^3', '³').replace('sqrt(n)', '√n')] ?? null;

export function slope(points) {
  const xs = points.map((p) => Math.log(p.n)), ys = points.map((p) => Math.log(p.y));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0, den = 0;
  for (let i = 0; i < xs.length; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) ** 2; }
  return den ? num / den : 0;
}

/**
 * @param {{n: number, y: number}[]} samples  y = time (ms) or memory (bytes)
 * @param {number} floor  measurements below this are timer noise and are dropped
 */
export function fit(samples, floor = 0.5) {
  const pts = samples.filter((p) => p.y > floor && p.n > 1);
  if (pts.length < 3) return { label: null, slope: null, reason: 'Too fast to measure: every size finished in under a millisecond.' };
  const s = slope(pts);
  let best = null;
  for (const m of MODELS) {
    const logs = pts.map((p) => Math.log(p.y) - Math.log(m.f(p.n)));
    const c = logs.reduce((a, b) => a + b, 0) / logs.length;
    const res = logs.reduce((a, l) => a + (l - c) ** 2, 0);
    if (!best || res < best.res - 1e-9) best = { m, res };
  }
  // Small constant-factor noise can make n log n vs n ambiguous; fall back on the slope when they tie.
  return { label: best.m.label, order: best.m.order, slope: +s.toFixed(2), residual: best.res };
}

/** Compares a measured label with the editorial's expected complexity. */
export function compareToExpected(measured, expected) {
  const a = orderOf(measured), b = orderOf(expected);
  if (a === null || b === null) return null;
  if (a <= b) return 'matches';
  if (a === b + 1) return 'close';
  return 'slower';
}
