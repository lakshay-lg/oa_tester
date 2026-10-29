export function random(rng, { n, nMin, x }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const street = x ?? rng.int(len + 1, 1000000000);
  return `${street} ${len}\n${rng.distinct(len, 1, street - 1).join(' ')}\n`;
}

// Lights added from left to right: one long gap shrinks every time.
export function sweep(rng, { n }) {
  const x = 1000000000;
  return `${x} ${n}\n${Array.from({ length: n }, (_, i) => (i + 1) * 4000).join(' ')}\n`;
}
