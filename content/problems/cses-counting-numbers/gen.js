// a in [lo, hi]; b = a + up to len (or anywhere up to hi). Big values are passed as strings.
export function random(rng, { lo = '0', hi = '1000000000000000000', len }) {
  const top = BigInt(hi);
  const a = rng.bigint(BigInt(lo), top);
  let b = len !== undefined ? a + rng.bigint(0n, BigInt(len)) : rng.bigint(a, top);
  if (b > top) b = top;
  return `${a} ${b}\n`;
}

// a ≤ b, both with the given number of digits.
export function digits(rng, { digits }) {
  const lo = 10n ** BigInt(digits - 1), hi = 10n ** BigInt(digits) - 1n;
  const a = rng.bigint(lo, hi);
  return `${a} ${rng.bigint(a, hi)}\n`;
}
