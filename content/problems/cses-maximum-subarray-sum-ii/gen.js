export function random(rng, { n, nMin, lo = -1000000000, hi = 1000000000, a, b }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const A = Math.min(len, a ?? rng.int(1, len));
  const B = Math.min(len, Math.max(A, b ?? rng.int(A, len)));
  return `${len} ${A} ${B}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}
