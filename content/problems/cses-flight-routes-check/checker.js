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

// Any valid pair is accepted. The checker tests strong connectivity itself and that the printed b really cannot be
// reached from the printed a.
function reach(n, start, adj, s) {
  const seen = new Uint8Array(n + 1), stack = [s];
  seen[s] = 1;
  while (stack.length) {
    const v = stack.pop();
    for (let e = start[v]; e < start[v + 1]; e++) if (!seen[adj[e]]) { seen[adj[e]] = 1; stack.push(adj[e]); }
  }
  return seen;
}

export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const fwd = readGraph(t, n, m, 2, true);
  const rev = readGraph([0, 0, ...Array.from({ length: m }, (_, i) => [t[3 + 2 * i], t[2 + 2 * i]]).flat()], n, m, 2, true);
  const a1 = reach(n, fwd.start, fwd.adj, 1), b1 = reach(n, rev.start, rev.adj, 1);
  let strong = true;
  for (let v = 1; v <= n; v++) if (!a1[v] || !b1[v]) strong = false;
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (strong) return out.length === 1 && out[0] === 'YES' ? true : { ok: false, message: 'every city can reach every other city, so the answer is YES' };
  if (out[0] !== 'NO' || out.length !== 3) return { ok: false, message: 'expected NO followed by two cities' };
  const a = Number(out[1]), b = Number(out[2]);
  if (!(a >= 1 && a <= n && b >= 1 && b <= n)) return { ok: false, message: `cities must be between 1 and ${n}` };
  return reach(n, fwd.start, fwd.adj, a)[b] ? { ok: false, message: `city ${b} can be reached from city ${a}` } : true;
}
