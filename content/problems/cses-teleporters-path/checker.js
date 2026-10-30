// Any valid sequence is accepted; the checker decides itself whether one exists (degree balance and every
// teleporter connected to level 1).
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1], KEY = 1048576;
  const outd = new Int32Array(n + 1), ind = new Int32Array(n + 1), parent = new Int32Array(n + 1);
  for (let v = 0; v <= n; v++) parent[v] = v;
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const arcs = new Set();
  for (let i = 0; i < m; i++) {
    const a = t[2 + 2 * i], b = t[3 + 2 * i];
    outd[a]++;
    ind[b]++;
    parent[find(a)] = find(b);
    arcs.add(a * KEY + b);
  }
  let possible = outd[1] - ind[1] === 1 && ind[n] - outd[n] === 1;
  for (let v = 2; v < n; v++) if (outd[v] !== ind[v]) possible = false;
  for (let v = 1; v <= n; v++) if ((outd[v] || ind[v]) && find(v) !== find(1)) possible = false;
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!possible) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'no such sequence exists, so the answer is IMPOSSIBLE' };
  if (out[0] === 'IMPOSSIBLE') return { ok: false, message: 'printed IMPOSSIBLE, but a sequence exists' };
  if (out.length !== m + 1) return { ok: false, message: `expected ${m + 1} levels, got ${out.length}` };
  const route = out.map(Number);
  if (route[0] !== 1 || route[m] !== n) return { ok: false, message: 'the sequence must start at level 1 and end at level n' };
  for (let i = 0; i < m; i++) {
    const k = route[i] * KEY + route[i + 1];
    if (!arcs.has(k)) return { ok: false, message: `step ${i + 1}: no unused teleporter from ${route[i]} to ${route[i + 1]}` };
    arcs.delete(k);
  }
  return true;
}
