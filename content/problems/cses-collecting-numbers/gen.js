export function random(rng, { n, nMin }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.perm(len, 1).join(' ')}\n`;
}

export function reversed(rng, { n }) {
  return `${n}\n${Array.from({ length: n }, (_, i) => n - i).join(' ')}\n`;
}
