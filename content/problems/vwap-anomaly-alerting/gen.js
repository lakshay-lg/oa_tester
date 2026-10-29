function query(rng, n, maxK) {
  let L = rng.int(0, n - 1), R = rng.int(0, n - 1);
  if (L > R) [L, R] = [R, L];
  const w = R - L + 1;
  const cap = Math.min(w, maxK ?? w);
  let a = rng.int(1, cap), b = rng.int(1, cap);
  if (a > b) [a, b] = [b, a];
  return [L, R, a, b];
}

// Prices drift around a base like a real tape; occasional spikes break the 5% band.
export function market(rng, { n, nMin, q, base = 100000, maxQty = 1000, maxK, spike = 0.05 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  let p = base;
  const price = rng.array(len, () => {
    p = Math.max(1, Math.round(p * (1 + rng.real(-0.02, 0.02))));
    return rng.bool(spike) ? Math.max(1, Math.round(p * rng.pick([0.7, 1.3, 1.6]))) : p;
  });
  return { price, quantity: rng.ints(len, 1, maxQty), queries: rng.array(q, () => query(rng, len, maxK)) };
}

// Uniform prices and quantities up to 10⁹: products need 128-bit arithmetic.
export function wide(rng, { n, nMin, q, maxK }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return { price: rng.ints(len, 1, 1000000000), quantity: rng.ints(len, 1, 1000000000), queries: rng.array(q, () => query(rng, len, maxK)) };
}

// Low prices then high prices: defective windows must straddle the middle, so scans run long.
export function twoClusters(rng, { n, q }) {
  const half = n >> 1;
  const price = rng.array(n, (i) => (i < half ? rng.int(10, 12) : rng.int(1000000, 1000100)));
  const queries = rng.array(q, () => [0, n - 1, 1, n]);
  return { price, quantity: new Array(n).fill(1000), queries };
}
