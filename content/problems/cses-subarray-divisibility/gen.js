export function random(rng, { n, nMin, lo = -1000000000, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}

// Every value a multiple of n: every subarray counts.
export function multiples(rng, { n }) {
  const m = Math.floor(1000000000 / n);
  return `${n}\n${rng.array(n, () => n * rng.int(-m, m)).join(' ')}\n`;
}
