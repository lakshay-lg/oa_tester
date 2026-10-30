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

// Any smallest set of streets is accepted: the checker computes the minimum cut size itself, then checks that the
// printed streets exist, are different, and really separate crossing 1 from crossing n.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1], KEY = 1048576;
  const A = new Int32Array(m), B = new Int32Array(m), streets = new Set();
  for (let i = 0; i < m; i++) {
    A[i] = t[2 + 2 * i];
    B[i] = t[3 + 2 * i];
    streets.add(Math.min(A[i], B[i]) * KEY + Math.max(A[i], B[i]));
  }
  const need = unitFlow(n, A, B, 1, n, true);
  const out = output.trim().split(/\s+/).filter(Boolean).map(Number);
  if (out[0] !== need) return { ok: false, message: `expected ${need} streets, got ${out[0]}` };
  if (out.length !== 1 + 2 * need) return { ok: false, message: `expected ${need} streets after the count` };
  const closed = new Set();
  for (let i = 0; i < need; i++) {
    const a = out[1 + 2 * i], b = out[2 + 2 * i], k = Math.min(a, b) * KEY + Math.max(a, b);
    if (!streets.has(k)) return { ok: false, message: `there is no street between ${a} and ${b}` };
    if (closed.has(k)) return { ok: false, message: `the street ${a} – ${b} is listed twice` };
    closed.add(k);
  }
  const adj = Array.from({ length: n + 1 }, () => []);
  for (let i = 0; i < m; i++) {
    if (closed.has(Math.min(A[i], B[i]) * KEY + Math.max(A[i], B[i]))) continue;
    adj[A[i]].push(B[i]);
    adj[B[i]].push(A[i]);
  }
  const seen = new Uint8Array(n + 1), stack = [1];
  seen[1] = 1;
  while (stack.length) for (const u of adj[stack.pop()]) if (!seen[u]) { seen[u] = 1; stack.push(u); }
  return seen[n] ? { ok: false, message: 'crossing n can still be reached from crossing 1' } : true;
}
