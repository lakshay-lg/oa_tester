export function random(rng, { n, nMin, m, mMin, hi = 1000000000 }) {
  const a = nMin ? rng.int(nMin, n) : n;
  const b = mMin ? rng.int(mMin, m) : m;
  return `${a} ${b}\n${rng.ints(a, 1, hi).join(' ')}\n${rng.ints(b, 1, hi).join(' ')}\n`;
}

// Two random arrays of length n.
export function square(rng, { n, hi = 1000000000 }) {
  return `${n} ${n}\n${rng.ints(n, 1, hi).join(' ')}\n${rng.ints(n, 1, hi).join(' ')}\n`;
}

// The same array twice.
export function same(rng, { n, hi = 1000000000 }) {
  const a = rng.ints(n, 1, hi).join(' ');
  return `${n} ${n}\n${a}\n${a}\n`;
}
