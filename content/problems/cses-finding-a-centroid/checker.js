// Any centroid is accepted: removing the printed node must leave parts of at most ⌊n/2⌋ nodes each.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0];
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (out.length !== 1) return { ok: false, message: `expected one node, got ${out.length} numbers` };
  const c = Number(out[0]);
  if (!Number.isInteger(c) || c < 1 || c > n) return { ok: false, message: `${out[0]} is not a node` };
  const adj = Array.from({ length: n + 1 }, () => []);
  for (let i = 0; i < n - 1; i++) {
    adj[t[1 + 2 * i]].push(t[2 + 2 * i]);
    adj[t[2 + 2 * i]].push(t[1 + 2 * i]);
  }
  const parent = new Int32Array(n + 1), size = new Int32Array(n + 1).fill(1), order = [c];
  parent[c] = -1;
  for (let i = 0; i < order.length; i++) for (const u of adj[order[i]]) if (u !== parent[order[i]]) { parent[u] = order[i]; order.push(u); }
  for (let i = order.length - 1; i > 0; i--) size[parent[order[i]]] += size[order[i]];
  for (const u of adj[c]) if (size[u] > Math.floor(n / 2)) return { ok: false, message: `removing ${c} leaves a part of ${size[u]} nodes, more than ⌊n/2⌋ = ${Math.floor(n / 2)}` };
  return true;
}
