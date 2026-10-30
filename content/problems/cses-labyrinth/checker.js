// Any shortest path is accepted: the checker runs its own BFS for the distance, then walks the printed path.
export function check({ input, output }) {
  const lines = input.split('\n');
  const [n, m] = lines[0].trim().split(/\s+/).map(Number);
  const g = lines.slice(1, 1 + n).map((s) => s.trim());
  let start = -1, goal = -1;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if (g[i][j] === 'A') start = i * m + j;
      if (g[i][j] === 'B') goal = i * m + j;
    }
  const dist = new Int32Array(n * m).fill(-1), queue = new Int32Array(n * m);
  let head = 0, tail = 0;
  dist[start] = 0;
  queue[tail++] = start;
  while (head < tail) {
    const cell = queue[head++], r = Math.floor(cell / m), c = cell % m;
    for (const [dr, dc] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] === '#' || dist[nr * m + nc] !== -1) continue;
      dist[nr * m + nc] = dist[cell] + 1;
      queue[tail++] = nr * m + nc;
    }
  }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (dist[goal] === -1) return out.length === 1 && out[0] === 'NO' ? true : { ok: false, message: 'B cannot be reached, so the answer is NO' };
  if (out[0] !== 'YES') return { ok: false, message: 'a path exists, so the first line must be YES' };
  if (out.length !== 3) return { ok: false, message: 'expected YES, the length and the path' };
  const len = Number(out[1]), path = out[2];
  if (len !== dist[goal]) return { ok: false, message: `length ${out[1]}, but a shortest path has length ${dist[goal]}` };
  if (path.length !== len) return { ok: false, message: `the path has ${path.length} moves, not ${len}` };
  const step = { L: [0, -1], R: [0, 1], U: [-1, 0], D: [1, 0] };
  let r = Math.floor(start / m), c = start % m;
  for (let k = 0; k < path.length; k++) {
    const s = step[path[k]];
    if (!s) return { ok: false, message: `unknown move "${path[k]}"` };
    r += s[0];
    c += s[1];
    if (r < 0 || r >= n || c < 0 || c >= m || g[r][c] === '#') return { ok: false, message: `move ${k + 1} leaves the map or walks into a wall` };
  }
  return r * m + c === goal ? true : { ok: false, message: 'the path does not end at B' };
}
