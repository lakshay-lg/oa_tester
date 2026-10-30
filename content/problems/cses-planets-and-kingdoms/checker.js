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

// Any labelling is accepted if it has the right number of kingdoms and gives two planets the same label exactly
// when they are in the same strongly connected component.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const A = new Int32Array(m), B = new Int32Array(m);
  for (let i = 0; i < m; i++) { A[i] = t[2 + 2 * i]; B[i] = t[3 + 2 * i]; }
  const { comp, count } = scc(n, A, B);
  const out = output.trim().split(/\s+/).filter(Boolean).map(Number);
  if (out[0] !== count) return { ok: false, message: `expected ${count} kingdoms, got ${out[0]}` };
  if (out.length !== n + 1) return { ok: false, message: `expected ${n} labels after the count` };
  const compOf = new Int32Array(count + 1).fill(-1), labelOf = new Int32Array(count).fill(0);
  for (let v = 1; v <= n; v++) {
    const label = out[v], c = comp[v];
    if (!(label >= 1 && label <= count)) return { ok: false, message: `planet ${v}: the label must be between 1 and ${count}` };
    if (compOf[label] === -1 && labelOf[c] === 0) { compOf[label] = c; labelOf[c] = label; }
    if (compOf[label] !== c || labelOf[c] !== label) return { ok: false, message: `planet ${v} has the wrong kingdom: labels must match the mutually reachable groups` };
  }
  return true;
}
