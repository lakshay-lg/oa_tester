export function random(rng, { n, nMin, maxV }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return { threadSize: rng.ints(len, 1, maxV) };
}

// Strictly increasing values: every peak is expensive, the cheapest layout is not obvious.
export function staircase(rng, { n, step }) {
  return { threadSize: rng.array(n, (i) => 1 + i * step) };
}

// Alternating high/low already has peaks on one parity only.
export function zigzag(rng, { n, low, high }) {
  return { threadSize: rng.array(n, (i) => (i % 2 ? high - rng.int(0, 3) : low + rng.int(0, 3))) };
}
