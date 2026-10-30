// Any maximum set of pairs is accepted: the checker finds the maximum matching size itself (Kuhn's algorithm).
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1], k = t[2], KEY = 1048576;
  const adj = Array.from({ length: n + 1 }, () => []), allowed = new Set();
  for (let i = 0; i < k; i++) {
    const a = t[3 + 2 * i], b = t[4 + 2 * i];
    adj[a].push(b);
    allowed.add(a * KEY + b);
  }
  const girl = new Int32Array(m + 1), stamp = new Int32Array(m + 1);
  const tryBoy = (a, s) => {
    for (const b of adj[a]) {
      if (stamp[b] === s) continue;
      stamp[b] = s;
      if (!girl[b] || tryBoy(girl[b], s)) { girl[b] = a; return true; }
    }
    return false;
  };
  let best = 0;
  for (let a = 1; a <= n; a++) if (tryBoy(a, a)) best++;
  const out = output.trim().split(/\s+/).filter(Boolean).map(Number);
  if (out[0] !== best) return { ok: false, message: `expected ${best} pairs, got ${out[0]}` };
  if (out.length !== 1 + 2 * best) return { ok: false, message: `expected ${best} pairs after the count` };
  const boys = new Set(), girls = new Set();
  for (let i = 0; i < best; i++) {
    const a = out[1 + 2 * i], b = out[2 + 2 * i];
    if (!allowed.has(a * KEY + b)) return { ok: false, message: `boy ${a} and girl ${b} are not a possible pair` };
    if (boys.has(a) || girls.has(b)) return { ok: false, message: `boy ${a} or girl ${b} appears in two pairs` };
    boys.add(a);
    girls.add(b);
  }
  return true;
}
