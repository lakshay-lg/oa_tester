export function random(rng, { n, nMin, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, 1, hi).join(' ')}\n`;
}

// order: 'inc' (strictly increasing), 'dec' (strictly decreasing) or 'same' (all equal).
export function sorted(rng, { n, order }) {
  const a = rng.distinct(n, 1, 1000000000).sort((p, q) => p - q);
  if (order === 'dec') a.reverse();
  if (order === 'same') a.fill(a[0]);
  return `${n}\n${a.join(' ')}\n`;
}
