// Random edges with lengths in [lo, hi] (no loops, parallel edges allowed). plant = 1 adds a negative cycle
// through `size` random nodes whose lengths add up to −1 (pairs of +x and −x, then −1).
export function random(rng, { n, nMin, m, lo = -1000000000, hi = 1000000000, plant = 0, size = 3 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const edges = [];
  if (plant) {
    const k = Math.min(size, len), nodes = rng.sample(Array.from({ length: len }, (_, i) => i + 1), k);
    const w = [];
    for (let i = 0; i + 1 < k; i += 2) {
      const x = rng.int(0, 999999999);
      w.push(x, -x);
    }
    while (w.length > k - 1) w.pop();
    w.push(-1 - w.reduce((s, x) => s + x, 0));
    for (let i = 0; i < k; i++) edges.push([nodes[i], nodes[(i + 1) % k], w[i]]);
  }
  const total = Math.max(m ?? len, edges.length);
  while (edges.length < total) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b) edges.push([a, b, rng.int(lo, hi)]);
  }
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}

// Edges only go forward along a random order: no cycles at all, however negative the lengths.
export function dag(rng, { n, m, lo = -1000000000, hi = 1000000000 }) {
  const order = rng.perm(n, 1), edges = [];
  for (let i = 0; i + 1 < n; i++) edges.push([order[i], order[i + 1], rng.int(lo, hi)]);
  while (edges.length < m) {
    const i = rng.int(0, n - 2), j = rng.int(i + 1, n - 1);
    edges.push([order[i], order[j], rng.int(lo, hi)]);
  }
  rng.shuffle(edges);
  return `${n} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
