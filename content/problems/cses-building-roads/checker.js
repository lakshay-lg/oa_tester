// Any valid answer is accepted: the right number of new roads, after which every city can reach every other.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const parent = new Int32Array(n + 1);
  for (let i = 0; i <= n; i++) parent[i] = i;
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let comps = n;
  const unite = (a, b) => {
    a = find(a);
    b = find(b);
    if (a !== b) {
      parent[a] = b;
      comps--;
    }
  };
  for (let i = 0; i < m; i++) unite(t[2 + 2 * i], t[3 + 2 * i]);
  const need = comps - 1;
  const out = output.trim().split(/\s+/).filter(Boolean).map(Number);
  if (!out.length || out[0] !== need) return { ok: false, message: `expected ${need} new roads, got ${out[0]}` };
  if (out.length !== 1 + 2 * need) return { ok: false, message: `expected ${need} pairs of cities after the count` };
  for (let i = 0; i < need; i++) {
    const a = out[1 + 2 * i], b = out[2 + 2 * i];
    if (!(a >= 1 && a <= n && b >= 1 && b <= n)) return { ok: false, message: `road ${i + 1}: cities must be between 1 and ${n}` };
    unite(a, b);
  }
  return comps === 1 ? true : { ok: false, message: 'after the new roads some cities still cannot reach each other' };
}
