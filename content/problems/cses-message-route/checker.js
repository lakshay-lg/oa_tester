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

const KEY = 1048576;
function edgeSet(t, m, at, directed, stride = 2) {
  const s = new Set();
  for (let i = 0; i < m; i++) {
    const a = t[at + stride * i], b = t[at + stride * i + 1];
    s.add(a * KEY + b);
    if (!directed) s.add(b * KEY + a);
  }
  return s;
}

// Any shortest route is accepted: the checker finds the shortest distance itself and checks the printed route.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const { start, adj } = readGraph(t, n, m, 2, false);
  const dist = new Int32Array(n + 1).fill(-1), queue = new Int32Array(n);
  let head = 0, tail = 0;
  dist[1] = 0;
  queue[tail++] = 1;
  while (head < tail) {
    const v = queue[head++];
    for (let e = start[v]; e < start[v + 1]; e++) if (dist[adj[e]] < 0) { dist[adj[e]] = dist[v] + 1; queue[tail++] = adj[e]; }
  }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (dist[n] < 0) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'computer n cannot be reached, so the answer is IMPOSSIBLE' };
  const k = Number(out[0]);
  if (k !== dist[n] + 1) return { ok: false, message: `${out[0]} computers, but a shortest route has ${dist[n] + 1}` };
  if (out.length !== k + 1) return { ok: false, message: `expected ${k} computers after the count` };
  const route = out.slice(1).map(Number);
  if (route[0] !== 1 || route[k - 1] !== n) return { ok: false, message: 'the route must start at 1 and end at n' };
  const edges = edgeSet(t, m, 2, false);
  for (let i = 0; i + 1 < k; i++) if (!edges.has(route[i] * KEY + route[i + 1])) return { ok: false, message: `computers ${route[i]} and ${route[i + 1]} are not connected` };
  return true;
}
