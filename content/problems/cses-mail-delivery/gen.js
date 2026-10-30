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

    // Closed walks without repeated streets, glued at crossings already used (starting at crossing 1, or at another
    // crossing when away = 1), so every degree is even. odd = 1 adds one more street; apart = 1 adds a separate
    // closed walk that touches nothing else. span limits the crossings used to the first span numbers.
    export function euler(rng, { n, nMin, m, odd = 0, apart = 0, away = 0, span }) {
      const len = nMin ? rng.int(nMin, n) : n;
      const top = Math.min(len, span ?? len);
      const pool = Array.from({ length: top }, (_, i) => i + 1).filter((v) => !away || v !== 1);
      const half = apart ? pool.slice(0, Math.max(3, Math.floor(pool.length / 2))) : pool;
      const { edges, seen } = eulerian(rng, len, m, away ? pool[0] : 1, false, half);
      const key = (a, b) => (a < b ? a * KEY + b : b * KEY + a);
      if (apart) {
        const rest = pool.slice(half.length);
        if (rest.length >= 3) closedWalk(rng, rest[0], rest, 3, seen, edges, false);
      }
      if (odd) {
        for (let tries = 0; tries < 1000; tries++) {
          const a = rng.int(1, len), b = rng.int(1, len);
          if (a !== b && !seen.has(key(a, b))) { seen.add(key(a, b)); edges.push([a, b]); break; }
        }
      }
      rng.shuffle(edges);
      return `${len} ${edges.length}\n${edges.map((e) => (rng.bool() ? e : [e[1], e[0]]).join(' ')).join('\n')}\n`;
    }
