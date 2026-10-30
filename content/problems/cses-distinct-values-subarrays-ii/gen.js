export function random(rng, { n, nMin, k, kMax, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const kk = Math.min(len, k ?? rng.int(1, Math.min(len, kMax ?? len)));
  return `${len} ${kk}\n${rng.ints(len, 1, hi).join(' ')}\n`;
}
