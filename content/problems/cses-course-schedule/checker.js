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

function topoOrder(n, start, adj) {
  const indeg = new Int32Array(n + 1);
  for (let e = 0; e < adj.length; e++) indeg[adj[e]]++;
  const order = new Int32Array(n);
  let head = 0, tail = 0;
  for (let v = 1; v <= n; v++) if (!indeg[v]) order[tail++] = v;
  while (head < tail) {
    const v = order[head++];
    for (let e = start[v]; e < start[v + 1]; e++) if (--indeg[adj[e]] === 0) order[tail++] = adj[e];
  }
  return order.subarray(0, tail);
}

// Any valid order is accepted; the checker decides with its own topological sort whether one exists.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const { start, adj } = readGraph(t, n, m, 2, true);
  const possible = topoOrder(n, start, adj).length === n;
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!possible) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'the requirements contain a cycle, so the answer is IMPOSSIBLE' };
  if (out[0] === 'IMPOSSIBLE') return { ok: false, message: 'printed IMPOSSIBLE, but an order exists' };
  if (out.length !== n) return { ok: false, message: `expected ${n} courses, got ${out.length}` };
  const pos = new Int32Array(n + 1).fill(-1);
  for (let i = 0; i < n; i++) {
    const c = Number(out[i]);
    if (!(c >= 1 && c <= n) || pos[c] !== -1) return { ok: false, message: 'the order must list every course exactly once' };
    pos[c] = i;
  }
  for (let i = 0; i < m; i++) {
    const a = t[2 + 2 * i], b = t[3 + 2 * i];
    if (pos[a] > pos[b]) return { ok: false, message: `course ${a} must come before course ${b}` };
  }
  return true;
}
