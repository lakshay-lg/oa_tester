// A path 1 → … → n through `via` random cities, with one flight back along the path (so there are endlessly many
// routes), plus random flights up to m (parallel flights allowed). Prices in [1, cMax].
export function random(rng, { n, nMin, m, k, kMin = 1, via = 3, cMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const middle = rng.sample(Array.from({ length: len - 2 }, (_, i) => i + 2), Math.min(via, len - 2));
  const path = [1, ...middle, len];
  const edges = [];
  for (let i = 0; i + 1 < path.length; i++) edges.push([path[i], path[i + 1], rng.int(1, cMax)]);
  const j = rng.int(1, path.length - 1);
  edges.push([path[j], path[rng.int(0, j - 1)], rng.int(1, cMax)]);
  while (edges.length < (m ?? len)) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b) edges.push([a, b, rng.int(1, cMax)]);
  }
  rng.shuffle(edges);
  return `${len} ${edges.length} ${k ?? rng.int(kMin, 10)}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
