// Any valid route is accepted; the checker decides itself whether one exists (all degrees even, every street
// reachable from crossing 1).
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1], KEY = 1048576;
  const deg = new Int32Array(n + 1), parent = new Int32Array(n + 1);
  for (let v = 0; v <= n; v++) parent[v] = v;
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const streets = new Map();
  for (let i = 0; i < m; i++) {
    const a = t[2 + 2 * i], b = t[3 + 2 * i];
    deg[a]++;
    deg[b]++;
    parent[find(a)] = find(b);
    const k = Math.min(a, b) * KEY + Math.max(a, b);
    streets.set(k, (streets.get(k) || 0) + 1);
  }
  let possible = true;
  for (let v = 1; v <= n; v++) if (deg[v] % 2 || (deg[v] && find(v) !== find(1))) possible = false;
  if (m > 0 && !deg[1]) possible = false;
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!possible) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'no such route exists, so the answer is IMPOSSIBLE' };
  if (out[0] === 'IMPOSSIBLE') return { ok: false, message: 'printed IMPOSSIBLE, but a route exists' };
  if (out.length !== m + 1) return { ok: false, message: `expected ${m + 1} crossings, got ${out.length}` };
  const route = out.map(Number);
  if (route[0] !== 1 || route[m] !== 1) return { ok: false, message: 'the route must start and end at crossing 1' };
  for (let i = 0; i < m; i++) {
    const a = route[i], b = route[i + 1], k = Math.min(a, b) * KEY + Math.max(a, b);
    const left = streets.get(k) || 0;
    if (!left) return { ok: false, message: `step ${i + 1}: no unused street between ${a} and ${b}` };
    streets.set(k, left - 1);
  }
  return true;
}
