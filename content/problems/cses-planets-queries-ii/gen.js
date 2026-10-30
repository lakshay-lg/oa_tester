// shape: 'random' (uniform targets), 'cycle' (one cycle through every planet), 'path' (one long tail into a
// planet that teleports to itself) or 'self' (every planet teleports to itself).
function teleporters(rng, n, shape) {
  const t = new Int32Array(n + 1);
  const p = rng.perm(n, 1);
  if (shape === 'cycle') for (let i = 0; i < n; i++) t[p[i]] = p[(i + 1) % n];
  else if (shape === 'path') { for (let i = 0; i + 1 < n; i++) t[p[i]] = p[i + 1]; t[p[n - 1]] = p[n - 1]; }
  else if (shape === 'self') for (let v = 1; v <= n; v++) t[v] = v;
  else for (let v = 1; v <= n; v++) t[v] = rng.int(1, n);
  return t;
}

// Components of at most `comp` planets, each a cycle of at most `cyc` planets with trees of depth at most `depth`
// hanging off it, so every walk repeats a planet within cyc + depth steps. spine = 1 starts each component's trees
// with one path of the full depth. depth = 0 makes every planet part of a cycle.
function bounded(rng, n, { comp = 20000, cyc = 2500, depth = 2500, spine = 0 }) {
  const ids = rng.perm(n, 1), t = new Int32Array(n + 1);
  for (let used = 0; used < n;) {
    const size = Math.min(n - used, depth === 0 ? rng.int(1, Math.min(comp, cyc)) : rng.int(1, comp));
    const nodes = ids.slice(used, used + size);
    used += size;
    const c = depth === 0 ? size : rng.int(1, Math.min(cyc, size));
    for (let i = 0; i < c; i++) t[nodes[i]] = nodes[(i + 1) % c];
    const d = new Int32Array(size);
    let i = c;
    if (spine) for (let s = 0; s < depth && i < size; s++, i++) { t[nodes[i]] = nodes[i === c ? 0 : i - 1]; d[i] = s + 1; }
    const open = [];
    for (let j = 0; j < i; j++) if (d[j] < depth) open.push(j);
    for (; i < size; i++) {
      const p = open[rng.int(0, open.length - 1)];
      t[nodes[i]] = nodes[p];
      d[i] = d[p] + 1;
      if (d[i] < depth) open.push(i);
    }
  }
  return t;
}

const list = (t) => Array.from(t.subarray(1)).join(' ');

    // Half of the questions ask for a planet that a reaches within rMax teleports, the rest are random.
    export function queries(rng, { n, nMin, q, rMax = 100, comp, cyc, depth, spine }) {
      const len = nMin ? rng.int(nMin, n) : n;
      const t = bounded(rng, len, { comp, cyc, depth, spine });
      const qs = rng.array(q, () => {
        const a = rng.int(1, len);
        if (rng.bool()) return `${a} ${rng.int(1, len)}`;
        let b = a;
        for (let r = rng.int(0, rMax); r > 0; r--) b = t[b];
        return `${a} ${b}`;
      });
      return `${len} ${q}\n${list(t)}\n${qs.join('\n')}\n`;
    }
