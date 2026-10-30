const KEY = 1048576;

// Clusters of at most `cluster` nodes, each strongly connected when strong = 1 (a random cycle plus random arcs
// inside it). Clusters sit in `layers` layers and arcs between clusters only go to a higher layer, so a path
// without repeats crosses at most `layers` clusters. Returns the arcs.
function clusterArcs(rng, len, { m, cluster = 1500, layers = 3, strong = 1, inside = 0.5 }) {
  const ids = rng.perm(len, 1), cl = new Int32Array(len + 1), groups = [], level = [];
  for (let i = 0; i < len;) {
    const size = Math.min(len - i, rng.int(1, cluster));
    const g = ids.slice(i, i + size);
    g.forEach((v) => { cl[v] = groups.length; });
    groups.push(g);
    level.push(rng.int(0, layers - 1));
    i += size;
  }
  const arcs = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(a * KEY + b)) return;
    seen.add(a * KEY + b);
    arcs.push([a, b]);
  };
  if (strong) for (const g of groups) if (g.length > 1) for (let i = 0; i < g.length; i++) add(g[i], g[(i + 1) % g.length]);
  const target = Math.max(arcs.length, m ?? len);
  for (let tries = 0; arcs.length < target && tries < 50 * target; tries++) {
    const a = rng.int(1, len);
    if (rng.bool(inside)) {
      const g = groups[cl[a]];
      add(a, g[rng.int(0, g.length - 1)]);
    } else {
      const b = rng.int(1, len);
      if (level[cl[a]] < level[cl[b]]) add(a, b);
      else if (level[cl[b]] < level[cl[a]]) add(b, a);
    }
  }
  if (!arcs.length && len > 1) add(1, 2);
  return rng.shuffle(arcs);
}

    export function clusters(rng, { n, nMin, m, cluster, layers, strong, inside, kMax = 1000000000 }) {
      const len = nMin ? rng.int(nMin, n) : n;
      const arcs = clusterArcs(rng, len, { m, cluster, layers, strong, inside });
      return `${len} ${arcs.length}\n${rng.ints(len, 1, kMax).join(' ')}\n${arcs.map((e) => e.join(' ')).join('\n')}\n`;
    }
