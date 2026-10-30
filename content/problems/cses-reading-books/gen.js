export function random(rng, { n, nMin, lo = 1, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}

// One very long book: the answer is twice its length.
export function oneLong(rng, { n }) {
  const t = rng.ints(n, 1, 1000);
  t[rng.int(0, n - 1)] = 1000000000;
  return `${n}\n${t.join(' ')}\n`;
}
