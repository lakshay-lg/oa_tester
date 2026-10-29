export function random(rng, { n, nMin, lo = 1, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}

export function increasing(rng, { n }) {
  return `${n}\n${Array.from({ length: n }, (_, i) => 1 + i * 4000 + rng.int(0, 3999)).join(' ')}\n`;
}
