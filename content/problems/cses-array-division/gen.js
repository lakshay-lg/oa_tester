export function random(rng, { n, nMin, k, lo = 1, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const parts = Math.min(len, k ?? rng.int(1, len));
  return `${len} ${parts}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}
