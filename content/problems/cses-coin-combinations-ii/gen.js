// n distinct coin values from [cMin, cMax]; x from [1, xMax] unless given.
export function random(rng, { n, nMin, x, xMax = 1000000, cMin = 1, cMax = 1000000 }) {
  const len = Math.min(nMin ? rng.int(nMin, n) : n, cMax - cMin + 1);
  return `${len} ${x ?? rng.int(1, xMax)}\n${rng.distinct(len, cMin, cMax).join(' ')}\n`;
}

// Only even coins and an odd target: the sum cannot be paid.
export function evens(rng, { n, x = 999999, cMax = 1000000 }) {
  return `${n} ${x}\n${rng.distinct(n, 1, cMax / 2).map((v) => 2 * v).join(' ')}\n`;
}
