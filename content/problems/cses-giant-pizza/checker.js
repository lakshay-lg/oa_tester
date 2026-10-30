function csr(n, A, B) {
  const start = new Int32Array(n + 2);
  for (let i = 0; i < A.length; i++) start[A[i] + 1]++;
  for (let v = 1; v <= n + 1; v++) start[v] += start[v - 1];
  const pos = start.slice(), adj = new Int32Array(A.length);
  for (let i = 0; i < A.length; i++) adj[pos[A[i]]++] = B[i];
  return { start, adj };
}

// comp[v] in 0 … count − 1, numbered in topological order of the condensation (iterative Kosaraju).
function scc(n, A, B) {
  const fwd = csr(n, A, B), rev = csr(n, B, A);
  const order = new Int32Array(n), seen = new Uint8Array(n + 1), it = new Int32Array(n + 2), stack = new Int32Array(n + 1);
  let cnt = 0;
  for (let s = 1; s <= n; s++) {
    if (seen[s]) continue;
    let top = 0;
    stack[top++] = s;
    seen[s] = 1;
    it[s] = fwd.start[s];
    while (top) {
      const v = stack[top - 1];
      if (it[v] < fwd.start[v + 1]) {
        const u = fwd.adj[it[v]++];
        if (!seen[u]) { seen[u] = 1; it[u] = fwd.start[u]; stack[top++] = u; }
      } else {
        order[cnt++] = v;
        top--;
      }
    }
  }
  const comp = new Int32Array(n + 1).fill(-1);
  let count = 0;
  for (let i = n - 1; i >= 0; i--) {
    const s = order[i];
    if (comp[s] !== -1) continue;
    let top = 0;
    stack[top++] = s;
    comp[s] = count;
    while (top) {
      const v = stack[--top];
      for (let e = rev.start[v]; e < rev.start[v + 1]; e++) if (comp[rev.adj[e]] === -1) { comp[rev.adj[e]] = count; stack[top++] = rev.adj[e]; }
    }
    count++;
  }
  return { comp, count };
}

// Any valid topping choice is accepted; the checker solves the 2-SAT instance itself to know whether one exists.
export function check({ input, output }) {
  const tok = input.trim().split(/\s+/);
  const n = Number(tok[0]), m = Number(tok[1]);
  const lit = (sign, x) => 2 * (Number(x) - 1) + (sign === '+' ? 1 : 2);  // nodes 1 … 2m; partner is ((v − 1) ^ 1) + 1
  const neg = (v) => ((v - 1) ^ 1) + 1;
  const A = new Int32Array(2 * n), B = new Int32Array(2 * n), wish = [];
  for (let i = 0; i < n; i++) {
    const a = lit(tok[2 + 4 * i], tok[3 + 4 * i]), b = lit(tok[4 + 4 * i], tok[5 + 4 * i]);
    wish.push([a, b]);
    A[2 * i] = neg(a); B[2 * i] = b;
    A[2 * i + 1] = neg(b); B[2 * i + 1] = a;
  }
  const { comp } = scc(2 * m, A, B);
  let possible = true;
  for (let x = 1; x <= m; x++) if (comp[2 * x - 1] === comp[2 * x]) possible = false;
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!possible) return out.length === 1 && out[0] === 'IMPOSSIBLE' ? true : { ok: false, message: 'the wishes contradict each other, so the answer is IMPOSSIBLE' };
  if (out[0] === 'IMPOSSIBLE') return { ok: false, message: 'printed IMPOSSIBLE, but a valid pizza exists' };
  if (out.length !== m) return { ok: false, message: `expected ${m} symbols, got ${out.length}` };
  for (let x = 0; x < m; x++) if (out[x] !== '+' && out[x] !== '-') return { ok: false, message: `topping ${x + 1}: the symbol must be + or -` };
  const holds = (v) => (out[(v - 1) >> 1] === '+') === ((v - 1) % 2 === 0);
  for (let i = 0; i < n; i++) if (!holds(wish[i][0]) && !holds(wish[i][1])) return { ok: false, message: `no wish of family member ${i + 1} comes true` };
  return true;
}
