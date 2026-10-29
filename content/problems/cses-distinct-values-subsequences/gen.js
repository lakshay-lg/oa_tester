export function random(rng, { n, nMin, lo = 1, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}

export function allDistinct(rng, { n }) {
  return `${n}\n${rng.distinct(n, 1, 1000000000).join(' ')}\n`;
}
