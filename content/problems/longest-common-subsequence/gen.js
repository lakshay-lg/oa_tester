const LOWER = 'abcdefghijklmnopqrstuvwxyz';

// Two random strings. Lengths are n and m (m defaults to n), or random in [nMin, n] / [nMin, m].
// A small alphabet makes long common subsequences.
export function random(rng, { n, m = n, nMin, alphabet = LOWER }) {
  const a = nMin ? rng.int(nMin, n) : n;
  const b = nMin ? rng.int(nMin, m) : m;
  return { str1: rng.string(a, alphabet), str2: rng.string(b, alphabet) };
}

// The same string twice: the answer is its length.
export function identical(rng, { n, alphabet = LOWER }) {
  const s = rng.string(n, alphabet);
  return { str1: s, str2: s };
}

// A string and its reverse.
export function reversed(rng, { n, alphabet = LOWER }) {
  const s = rng.string(n, alphabet);
  return { str1: s, str2: [...s].reverse().join('') };
}

// No letter in common: the answer is 0.
export function disjoint(rng, { n, m = n }) {
  return { str1: rng.string(n, 'abcdefghijklm'), str2: rng.string(m, 'nopqrstuvwxyz') };
}
