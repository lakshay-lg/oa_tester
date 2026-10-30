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

const KEY = 1048576;
function arcSet(t, m, at) {
  const s = new Set();
  for (let i = 0; i < m; i++) s.add(t[at + 2 * i] * KEY + t[at + 2 * i + 1]);
  return s;
}

// Any longest route is accepted; the checker computes the longest route length itself.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const { start, adj } = readGraph(t, n, m, 2, true);
  const best = new Int32Array(n + 1);  // cities on the longest route from 1 (0: unreachable)
  best[1] = 1;
  for (const v of topoOrder(n, start, adj)) {
    if (!best[v]) continue;
    for (let e = start[v]; e < start[v + 1]; e++) if (best[v] + 1 > best[adj[e]]) best[adj[e]] = best[v] + 1;
  }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!best[n]) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'city n cannot be reached, so the answer is IMPOSSIBLE' };
  const k = Number(out[0]);
  if (k !== best[n]) return { ok: false, message: `${out[0]} cities, but the longest route has ${best[n]}` };
  if (out.length !== k + 1) return { ok: false, message: `expected ${k} cities after the count` };
  const route = out.slice(1).map(Number);
  if (route[0] !== 1 || route[k - 1] !== n) return { ok: false, message: 'the route must start at 1 and end at n' };
  const arcs = arcSet(t, m, 2);
  for (let i = 0; i + 1 < k; i++) if (!arcs.has(route[i] * KEY + route[i + 1])) return { ok: false, message: `there is no flight from ${route[i]} to ${route[i + 1]}` };
  return true;
}
