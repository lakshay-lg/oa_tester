export function random(rng, { n, nMin, kMax = 1000000000, k }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len} ${k ?? rng.int(0, kMax)}\n`;
}
