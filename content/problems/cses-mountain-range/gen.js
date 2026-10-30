export function random(rng, { n, nMin, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, 1, hi).join(' ')}\n`;
}

// shape: 'inc' (strictly increasing), 'same' (all equal) or 'valley' (down, then up).
export function shaped(rng, { n, shape }) {
  const a = rng.distinct(n, 1, 1000000000).sort((p, q) => p - q);
  if (shape === 'same') a.fill(a[0]);
  if (shape === 'valley') {
    const left = [], right = [];
    a.forEach((v, i) => (i % 2 ? left : right).push(v));
    return `${n}\n${left.reverse().concat(right).join(' ')}\n`;
  }
  return `${n}\n${a.join(' ')}\n`;
}
