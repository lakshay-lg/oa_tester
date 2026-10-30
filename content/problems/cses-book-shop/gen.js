export function random(rng, { n, nMin, x, xMax = 100000, hMax = 1000, sMax = 1000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const budget = x ?? rng.int(1, xMax);
  return `${len} ${budget}\n${rng.ints(len, 1, hMax).join(' ')}\n${rng.ints(len, 1, sMax).join(' ')}\n`;
}
