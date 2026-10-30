const KEY = 1048576;
const key = (a, b) => (a < b ? a * KEY + b : b * KEY + a);

// n nodes split into random groups of at most `group` nodes; edges only join nodes of the same group, so no
// component is larger than a group. tree = 1 first joins each group with a random spanning tree; bip = 1 keeps
// every group bipartite (edges only between its two halves); odd = 1 then adds one edge inside a half of the
// largest group (an odd cycle). Random edges are added until there are m (or mPerNode·n) edges, or until
// `extra` edges beyond the spanning trees.
export function groups(rng, { n, nMin, m, mPerNode = 1, group = 5000, tree = 0, bip = 0, odd = 0, extra }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const order = rng.perm(len, 1);
  const gs = [];
  for (let i = 0; i < len;) {
    const size = Math.min(len - i, rng.int(1, group));
    gs.push(order.slice(i, i + size));
    i += size;
  }
  const side = new Int8Array(len + 1), gid = new Int32Array(len + 1);
  gs.forEach((g, k) => g.forEach((v, j) => { gid[v] = k; side[v] = j % 2; }));
  const edges = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(key(a, b))) return false;
    seen.add(key(a, b));
    edges.push([a, b]);
    return true;
  };
  if (tree) {
    for (const g of gs) {
      for (let j = 1; j < g.length; j++) {
        const p = !bip ? rng.int(0, j - 1) : j % 2 ? 2 * rng.int(0, (j - 1) / 2) : 2 * rng.int(0, j / 2 - 1) + 1;
        add(g[j], g[p]);
      }
    }
  }
  const target = extra !== undefined ? edges.length + extra : Math.max(edges.length, m ?? Math.round(len * mPerNode));
  const flat = [];
  for (const g of gs) if (g.length >= 2) for (const v of g) flat.push(v);
  for (let tries = 0; edges.length < target && flat.length && tries < 50 * target; tries++) {
    const a = flat[rng.int(0, flat.length - 1)], g = gs[gid[a]];
    const b = g[rng.int(0, g.length - 1)];
    if (bip && side[a] === side[b]) continue;
    add(a, b);
  }
  if (odd) {
    const g = gs.reduce((best, x) => (x.length > best.length ? x : best), gs[0]);
    for (let j = 2; j < g.length; j += 2) if (add(g[0], g[j])) break;
  }
  if (!edges.length && len >= 2) add(order[0], order[1]);
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map(([a, b]) => (rng.bool() ? `${a} ${b}` : `${b} ${a}`)).join('\n')}\n`;
}

    // Nodes on one path from 1 to n (random order in between), plus `extra` edges that skip a single node: shortest
    // routes are about half the path long, with many equally short choices.
    export function ladder(rng, { n, extra = 0 }) {
      const path = [1, ...rng.perm(n - 2, 2), n];
      const edges = [], seen = new Set();
      for (let i = 0; i + 1 < n; i++) {
        edges.push([path[i], path[i + 1]]);
        seen.add(key(path[i], path[i + 1]));
      }
      for (let tries = 0; edges.length < n - 1 + extra && tries < 50 * extra + 100; tries++) {
        const i = rng.int(0, n - 3), a = path[i], b = path[i + 2];
        if (seen.has(key(a, b))) continue;
        seen.add(key(a, b));
        edges.push([a, b]);
      }
      rng.shuffle(edges);
      return `${n} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
    }

    // Two separate halves, one with computer 1 and the other with computer n: no route.
    export function split(rng, { n, m }) {
      const rest = rng.perm(n - 2, 2), half = rest.length >> 1;
      const parts = [[1, ...rest.slice(0, half)], [n, ...rest.slice(half)]];
      const edges = [], seen = new Set();
      for (let tries = 0; edges.length < m && tries < 50 * m; tries++) {
        const g = parts[rng.int(0, 1)];
        const a = g[rng.int(0, g.length - 1)], b = g[rng.int(0, g.length - 1)];
        if (a === b || seen.has(key(a, b))) continue;
        seen.add(key(a, b));
        edges.push([a, b]);
      }
      return `${n} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
    }
