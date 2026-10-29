export function random(rng, { n, nMin, lo = 1, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}

// Lengths 1 or 10⁹ only: the cost is close to its maximum.
export function twoValues(rng, { n }) {
  return `${n}\n${rng.array(n, () => (rng.bool() ? 1 : 1000000000)).join(' ')}\n`;
}
