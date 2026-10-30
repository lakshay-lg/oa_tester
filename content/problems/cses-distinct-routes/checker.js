function unitFlow(n, A, B, s, t, undirected) {
  const m = A.length, to = new Int32Array(2 * m), cap = new Int32Array(2 * m), head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(2 * m);
  for (let i = 0; i < m; i++) {
    to[2 * i] = B[i]; cap[2 * i] = 1; nxt[2 * i] = head[A[i]]; head[A[i]] = 2 * i;
    to[2 * i + 1] = A[i]; cap[2 * i + 1] = undirected ? 1 : 0; nxt[2 * i + 1] = head[B[i]]; head[B[i]] = 2 * i + 1;
  }
  let flow = 0;
  const prev = new Int32Array(n + 1), queue = new Int32Array(n + 1);
  for (;;) {
    prev.fill(-1);
    prev[s] = -2;
    let qh = 0, qt = 0;
    queue[qt++] = s;
    while (qh < qt && prev[t] === -1) {
      const v = queue[qh++];
      for (let e = head[v]; e !== -1; e = nxt[e]) if (cap[e] > 0 && prev[to[e]] === -1) { prev[to[e]] = e; queue[qt++] = to[e]; }
    }
    if (prev[t] === -1) break;
    for (let v = t; v !== s; v = to[prev[v] ^ 1]) { cap[prev[v]]--; cap[prev[v] ^ 1]++; }
    flow++;
  }
  return flow;
}

// Any maximum set of routes is accepted: the checker computes the maximum number of routes itself (unit-capacity
// max flow), then replays the printed routes using every teleporter at most once.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1], KEY = 1048576;
  const A = new Int32Array(m), B = new Int32Array(m), left = new Map();
  for (let i = 0; i < m; i++) {
    A[i] = t[2 + 2 * i];
    B[i] = t[3 + 2 * i];
    const k = A[i] * KEY + B[i];
    left.set(k, (left.get(k) || 0) + 1);
  }
  const best = unitFlow(n, A, B, 1, n, false);
  const out = output.trim().split(/\s+/).filter(Boolean).map(Number);
  if (out[0] !== best) return { ok: false, message: `expected ${best} days, got ${out[0]}` };
  let p = 1;
  for (let d = 1; d <= best; d++) {
    const len = out[p++];
    if (!(len >= 2) || p + len > out.length) return { ok: false, message: `day ${d}: bad route length` };
    const route = out.slice(p, p + len);
    p += len;
    if (route[0] !== 1 || route[len - 1] !== n) return { ok: false, message: `day ${d}: the route must go from room 1 to room n` };
    for (let i = 0; i + 1 < len; i++) {
      const k = route[i] * KEY + route[i + 1], c = left.get(k) || 0;
      if (!c) return { ok: false, message: `day ${d}: no unused teleporter from ${route[i]} to ${route[i + 1]}` };
      left.set(k, c - 1);
    }
  }
  return p === out.length ? true : { ok: false, message: 'unexpected numbers after the last route' };
}
