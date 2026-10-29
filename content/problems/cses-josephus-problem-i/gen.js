export function random(rng, { n, nMin }) {
  return `${nMin ? rng.int(nMin, n) : n}\n`;
}
