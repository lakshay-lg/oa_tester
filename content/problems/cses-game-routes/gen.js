const KEY = 1048576;

// Nodes spread over `layers` layers; arcs only go from a lower layer to a higher one, so no path has more than
// `layers` nodes. ends = 1 puts node 1 in the first layer and node n in the last. chain = 1 adds a path from 1
// through every non-empty layer (ending at n when ends = 1). back = k adds k arcs to a lower layer (cycles).
// Arcs are distinct and never loops.
export function layered(rng, { n, nMin, m, layers, ends = 1, chain = 0, back = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const L = Math.max(1, Math.min(layers ?? len, len));
  const layer = new Int32Array(len + 1);
  for (let v = 1; v <= len; v++) layer[v] = rng.int(0, L - 1);
  if (ends && len > 1) { layer[1] = 0; layer[len] = L - 1; }
  const edges = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(a * KEY + b)) return false;
    seen.add(a * KEY + b);
    edges.push([a, b]);
    return true;
  };
  if (chain) {
    const byLayer = Array.from({ length: L }, () => []);
    for (let v = 1; v <= len; v++) byLayer[layer[v]].push(v);
    let prev = 1;
    for (let l = layer[1] + 1; l < L; l++) {
      if (!byLayer[l].length) continue;
      const v = ends && l === L - 1 ? len : byLayer[l][rng.int(0, byLayer[l].length - 1)];
      add(prev, v);
      prev = v;
    }
  }
  const target = Math.max(edges.length, (m ?? len) - back);
  for (let tries = 0; edges.length < target && tries < 50 * target; tries++) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (layer[a] < layer[b]) add(a, b);
    else if (layer[b] < layer[a]) add(b, a);
  }
  for (let k = 0, tries = 0; k < back && tries < 100000; tries++) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (layer[a] > layer[b] && add(a, b)) k++;
  }
  if (!edges.length && len > 1) add(1, len);
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}

    // A chain of d diamonds from level 1 to level n: each diamond doubles the number of routes.
    export function diamonds(rng, { d }) {
      const n = 3 * d + 1, ids = [1, ...rng.perm(n - 2, 2), n], edges = [];
      for (let i = 0; i < d; i++) {
        const v = ids[3 * i], a = ids[3 * i + 1], b = ids[3 * i + 2], w = ids[3 * i + 3];
        edges.push([v, a], [v, b], [a, w], [b, w]);
      }
      rng.shuffle(edges);
      return `${n} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
    }
