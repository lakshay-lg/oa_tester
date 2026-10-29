const LIM = 1000000000;

// Random array; a small value range (lo, hi) forces many duplicates.
export function random(rng, { n, nMin, lo = -LIM, hi = LIM }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return { nums: rng.ints(len, lo, hi) };
}

// Strictly increasing, strictly decreasing, or all equal.
export function shaped(rng, { n, shape }) {
  if (shape === 'increasing') return { nums: rng.array(n, (i) => -LIM + 3 * i + rng.int(0, 2)) };
  if (shape === 'decreasing') return { nums: rng.array(n, (i) => LIM - 3 * i - rng.int(0, 2)) };
  const v = rng.int(-LIM, LIM);
  return { nums: new Array(n).fill(v) };
}

// An increasing trend with noise: long answers that are still far from n.
export function noisy(rng, { n, noise }) {
  return { nums: rng.array(n, (i) => 10 * i + rng.int(-noise, noise)) };
}
