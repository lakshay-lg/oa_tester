const KEY = 1048576;

// A random closed walk of `len` steps from `start` over the nodes of `pool`, never reusing an edge already in
// `seen` (ordered pairs when directed). Adds it to `edges` and returns true, or returns false.
function closedWalk(rng, start, pool, len, seen, edges, directed, first) {
  const key = (a, b) => (directed || a < b ? a * KEY + b : b * KEY + a);
  for (let attempt = 0; attempt < 30; attempt++) {
    const walk = [start], local = new Set();
    let ok = true;
    for (let i = 1; i < len && ok; i++) {
      let v, tries = 0;
      do {
        v = i === 1 && first ? first : pool[rng.int(0, pool.length - 1)];
        tries++;
      } while ((v === walk[i - 1] || seen.has(key(walk[i - 1], v)) || local.has(key(walk[i - 1], v))) && tries < 20);
      if (tries >= 20) ok = false;
      else {
        local.add(key(walk[i - 1], v));
        walk.push(v);
      }
    }
    const last = walk[walk.length - 1];
    if (ok && last !== start && !seen.has(key(last, start)) && !local.has(key(last, start))) {
      local.add(key(last, start));
      walk.push(start);
      for (const k of local) seen.add(k);
      for (let i = 0; i + 1 < walk.length; i++) edges.push([walk[i], walk[i + 1]]);
      return true;
    }
  }
  return false;
}

// Closed walks glued together at nodes already used, starting from `start`, until there are about m edges.
function eulerian(rng, n, m, start, directed, pool, first) {
  const seen = new Set(), edges = [], used = [start];
  let tries = 0;
  while (edges.length < m && tries++ < 10 * m + 100) {
    const s = edges.length ? used[rng.int(0, used.length - 1)] : start;
    const before = edges.length;
    if (closedWalk(rng, s, pool, rng.int(directed ? 2 : 3, 8), seen, edges, directed, edges.length ? 0 : first))
      for (let i = before; i < edges.length; i++) used.push(edges[i][1]);
  }
  return { edges, seen };
}

    // A directed Euler circuit through the teleporter n → 1 (closed walks glued together), with that teleporter
    // removed: an Euler path from 1 to n. extra = 1 adds one more teleporter; apart = 1 adds a separate closed walk.
    export function path(rng, { n, nMin, m, extra = 0, apart = 0, span }) {
      const len = nMin ? rng.int(nMin, n) : n;
      const top = Math.min(len, span ?? len);
      const pool = Array.from({ length: top }, (_, i) => i + 1);
      if (!pool.includes(len)) pool.push(len);
      const half = apart ? pool.slice(0, Math.max(3, Math.floor(pool.length / 2))) : pool;
      if (apart && !half.includes(len)) half.push(len);
      if (apart && !half.includes(1)) half.push(1);
      const { edges, seen } = eulerian(rng, len, m + 1, len, true, half, 1);
      const k = edges.findIndex(([a, b]) => a === len && b === 1);
      edges.splice(k, 1);
      if (apart) {
        const rest = pool.filter((v) => !half.includes(v));
        if (rest.length >= 2) closedWalk(rng, rest[0], rest, 3, seen, edges, true);
      }
      if (extra) {
        for (let tries = 0; tries < 1000; tries++) {
          const a = rng.int(1, len), b = rng.int(1, len);
          if (a !== b && !seen.has(a * KEY + b)) { seen.add(a * KEY + b); edges.push([a, b]); break; }
        }
      }
      rng.shuffle(edges);
      return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
    }
