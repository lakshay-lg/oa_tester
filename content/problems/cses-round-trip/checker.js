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

// Any valid round trip is accepted; the checker decides with union-find whether one exists at all.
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
  let cycle = false;
  for (let i = 0; i < m; i++) {
    const a = find(t[2 + 2 * i]), b = find(t[3 + 2 * i]);
    if (a === b) cycle = true;
    else parent[a] = b;
  }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!cycle) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'the roads form no cycle, so the answer is IMPOSSIBLE' };
  if (out[0] === 'IMPOSSIBLE') return { ok: false, message: 'printed IMPOSSIBLE, but a round trip exists' };
  const k = Number(out[0]);
  if (!Number.isInteger(k) || k < 4) return { ok: false, message: 'a round trip lists at least 4 cities: the start, two or more others, and the start again' };
  if (out.length !== k + 1) return { ok: false, message: `expected ${k} cities after the count` };
  const route = out.slice(1).map(Number);
  if (route[0] !== route[k - 1]) return { ok: false, message: 'the trip must end where it started' };
  const seen = new Set();
  for (let i = 0; i < k - 1; i++) {
    if (seen.has(route[i])) return { ok: false, message: `city ${route[i]} is visited twice` };
    seen.add(route[i]);
  }
  const edges = edgeSet(t, m, 2, false);
  for (let i = 0; i + 1 < k; i++) if (!edges.has(route[i] * KEY + route[i + 1])) return { ok: false, message: `there is no road between ${route[i]} and ${route[i + 1]}` };
  return true;
}
