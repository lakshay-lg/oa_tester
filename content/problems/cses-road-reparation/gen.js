const KEY = 1048576;
const key = (a, b) => (a < b ? a * KEY + b : b * KEY + a);

// Random simple roads with costs in [cMin, cMax]. The cities are split into `parts` groups that never get
// connected to each other; tree = 1 first joins every group with a random spanning tree.
export function random(rng, { n, nMin, m, parts = 1, tree = 1, cMin = 1, cMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const P = Math.min(parts, len), group = new Int32Array(len + 1);
  const members = Array.from({ length: P }, () => []);
  rng.perm(len, 1).forEach((v, i) => {
    const g = i < P ? i : rng.int(0, P - 1);
    group[v] = g;
    members[g].push(v);
  });
  const edges = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(key(a, b))) return;
    seen.add(key(a, b));
    edges.push([a, b, rng.int(cMin, cMax)]);
  };
  if (tree) for (const g of members) for (let i = 1; i < g.length; i++) add(g[i], g[rng.int(0, i - 1)]);
  const target = Math.max(edges.length, m ?? len);
  for (let tries = 0; edges.length < target && tries < 50 * target; tries++) {
    const a = rng.int(1, len), g = members[group[a]];
    add(a, g[rng.int(0, g.length - 1)]);
  }
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
