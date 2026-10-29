export function random(rng, { n, nMin, x }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const cap = x ?? rng.int(1, 1000000000);
  return `${len} ${cap}\n${rng.ints(len, 1, cap).join(' ')}\n`;
}
