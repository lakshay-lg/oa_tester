// A random arborescence from node 1 (so every node is reachable), then random extra arcs up to m;
// parallel arcs are allowed, loops are not. Weights in [1, cMax].
export function random(rng, { n, nMin, m, cMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const order = [1, ...rng.perm(len - 1, 2)];
  const edges = [];
  for (let i = 1; i < len; i++) edges.push([order[rng.int(0, i - 1)], order[i], rng.int(1, cMax)]);
  const total = Math.max(m ?? len, len - 1);
  while (edges.length < total) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b) edges.push([a, b, rng.int(1, cMax)]);
  }
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}

// A chain 1 → 2 → … → n with weight c per arc, plus a direct arc 1 → v for every v that costs a little more
// than the chain: long distances and many superseded queue entries.
export function chain(rng, { n, c = 1000000000 }) {
  const edges = [];
  for (let v = 1; v < n; v++) edges.push([v, v + 1, c]);
  for (let v = 3; v <= n; v++) edges.push([1, v, Math.min(1000000000, c * (v - 1) + 1)]);
  rng.shuffle(edges);
  return `${n} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
