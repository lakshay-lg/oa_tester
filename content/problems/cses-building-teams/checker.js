function readGraph(t, n, m, at, directed, stride = 2) {
  const start = new Int32Array(n + 2);
  for (let i = 0; i < m; i++) {
    start[t[at + stride * i] + 1]++;
    if (!directed) start[t[at + stride * i + 1] + 1]++;
  }
  for (let v = 1; v <= n + 1; v++) start[v] += start[v - 1];
  const pos = start.slice(), adj = new Int32Array(start[n + 1]);
  for (let i = 0; i < m; i++) {
    const a = t[at + stride * i], b = t[at + stride * i + 1];
    adj[pos[a]++] = b;
    if (!directed) adj[pos[b]++] = a;
  }
  return { start, adj };
}

// Any valid split is accepted; the checker 2-colours the graph itself to know whether IMPOSSIBLE is right.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const { start, adj } = readGraph(t, n, m, 2, false);
  const color = new Int8Array(n + 1), queue = new Int32Array(n);
  let bip = true;
  for (let s = 1; s <= n && bip; s++) {
    if (color[s]) continue;
    color[s] = 1;
    let head = 0, tail = 0;
    queue[tail++] = s;
    while (head < tail && bip) {
      const v = queue[head++];
      for (let e = start[v]; e < start[v + 1]; e++) {
        const u = adj[e];
        if (!color[u]) { color[u] = 3 - color[v]; queue[tail++] = u; }
        else if (color[u] === color[v]) { bip = false; break; }
      }
    }
  }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!bip) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'the friendships contain an odd cycle, so the answer is IMPOSSIBLE' };
  if (out[0] === 'IMPOSSIBLE') return { ok: false, message: 'printed IMPOSSIBLE, but the pupils can be split' };
  if (out.length !== n) return { ok: false, message: `expected ${n} team numbers, got ${out.length}` };
  for (let i = 0; i < n; i++) if (out[i] !== '1' && out[i] !== '2') return { ok: false, message: `pupil ${i + 1}: the team must be 1 or 2` };
  for (let i = 0; i < m; i++) {
    const a = t[2 + 2 * i], b = t[3 + 2 * i];
    if (out[a - 1] === out[b - 1]) return { ok: false, message: `friends ${a} and ${b} are in the same team` };
  }
  return true;
}
