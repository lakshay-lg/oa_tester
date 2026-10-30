// Any safe escape is accepted. The checker computes when monsters can first reach every square, decides with
// its own search whether an escape exists, and replays the printed path.
export function check({ input, output }) {
  const lines = input.split('\n');
  const [n, m] = lines[0].trim().split(/\s+/).map(Number);
  const g = lines.slice(1, 1 + n).map((s) => s.trim());
  const N = n * m, INF = 1e9, D = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const mon = new Int32Array(N).fill(INF), queue = new Int32Array(N);
  let head = 0, tail = 0, start = -1;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if (g[i][j] === 'M') { mon[i * m + j] = 0; queue[tail++] = i * m + j; }
      if (g[i][j] === 'A') start = i * m + j;
    }
  while (head < tail) {
    const cell = queue[head++], r = Math.floor(cell / m), c = cell % m;
    for (const [dr, dc] of D) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] === '#' || mon[nr * m + nc] !== INF) continue;
      mon[nr * m + nc] = mon[cell] + 1;
      queue[tail++] = nr * m + nc;
    }
  }
  const border = (r, c) => r === 0 || r === n - 1 || c === 0 || c === m - 1;
  const dist = new Int32Array(N).fill(-1);
  let possible = false;
  head = tail = 0;
  dist[start] = 0;
  queue[tail++] = start;
  while (head < tail) {
    const cell = queue[head++], r = Math.floor(cell / m), c = cell % m;
    if (border(r, c)) { possible = true; break; }
    for (const [dr, dc] of D) {
      const next = (r + dr) * m + (c + dc);
      if (g[r + dr][c + dc] === '#' || dist[next] !== -1 || dist[cell] + 1 >= mon[next]) continue;
      dist[next] = dist[cell] + 1;
      queue[tail++] = next;
    }
  }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!possible) return out.length === 1 && out[0] === 'NO' ? true : { ok: false, message: 'no escape is safe, so the answer is NO' };
  if (out[0] !== 'YES') return { ok: false, message: 'an escape exists, so the first line must be YES' };
  const len = Number(out[1]), path = out[2] ?? '';
  if (!Number.isInteger(len) || len < 0 || len > N) return { ok: false, message: `the length must be between 0 and ${N}` };
  if (out.length !== (len ? 3 : 2) || path.length !== len) return { ok: false, message: `expected a path of ${len} moves` };
  const step = { L: [0, -1], R: [0, 1], U: [-1, 0], D: [1, 0] };
  let r = Math.floor(start / m), c = start % m;
  for (let k = 0; k < len; k++) {
    const s = step[path[k]];
    if (!s) return { ok: false, message: `unknown move "${path[k]}"` };
    r += s[0];
    c += s[1];
    if (r < 0 || r >= n || c < 0 || c >= m || g[r][c] === '#') return { ok: false, message: `move ${k + 1} leaves the map or walks into a wall` };
    if (k + 1 >= mon[r * m + c]) return { ok: false, message: `after move ${k + 1} a monster could already be on that square` };
  }
  return border(r, c) ? true : { ok: false, message: 'the path does not end on a boundary square' };
}
