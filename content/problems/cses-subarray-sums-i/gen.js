export function random(rng, { n, nMin, hi = 1000000000, xMax }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const a = rng.ints(len, 1, hi);
  return `${len} ${rng.int(1, xMax ?? hi)}\n${a.join(' ')}\n`;
}

// x is the sum of a random subarray (at most 10⁹), so there is at least one match.
export function picked(rng, { n, nMin, hi = 1000000000, maxLen = 50 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const a = rng.ints(len, 1, hi);
  const i = rng.int(0, len - 1), want = rng.int(1, maxLen);
  let x = a[i];
  for (let j = i + 1; j < len && j - i < want && x + a[j] <= 1000000000; j++) x += a[j];
  return `${len} ${x}\n${a.join(' ')}\n`;
}

// All ones: every window of length x matches.
export function ones(rng, { n, x }) {
  return `${n} ${x}\n${Array(n).fill(1).join(' ')}\n`;
}
