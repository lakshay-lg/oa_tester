// Weights in [wMin, wMax], clipped to the capacity x.
export function random(rng, { n, nMin, x, xMax = 1000000000, wMin = 1, wMax }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const cap = x ?? rng.int(1, xMax);
  const hi = Math.min(cap, wMax ?? cap), lo = Math.min(wMin, hi);
  return `${len} ${cap}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}
