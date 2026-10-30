// A path 1 → … → n through random cities plus random flights (parallel flights allowed); small prices make
// many routes cost the same.
export function random(rng, { n, nMin, m, via = 3, cMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const middle = rng.sample(Array.from({ length: Math.max(0, len - 2) }, (_, i) => i + 2), Math.min(via, Math.max(0, len - 2)));
  const path = len === 1 ? [1] : [1, ...middle, len];
  const edges = [];
  for (let i = 0; i + 1 < path.length; i++) edges.push([path[i], path[i + 1], rng.int(1, cMax)]);
  while (edges.length < (m ?? len)) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b || len === 1) edges.push([a, b, rng.int(1, cMax)]);
  }
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}

// d diamonds in a row: v → a → w and v → b → w cost 1 + 1, and v → w costs 2, so each diamond has three equally
// cheap ways through it, with one or two flights.
export function diamonds(rng, { d }) {
  const n = 3 * d + 1, ids = [1, ...rng.perm(n - 2, 2), n], edges = [];
  for (let i = 0; i < d; i++) {
    const v = ids[3 * i], a = ids[3 * i + 1], b = ids[3 * i + 2], w = ids[3 * i + 3];
    edges.push([v, a, 1], [a, w, 1], [v, b, 1], [b, w, 1], [v, w, 2]);
  }
  rng.shuffle(edges);
  return `${n} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
