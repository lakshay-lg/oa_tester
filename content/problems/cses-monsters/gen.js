// h × w grid (w defaults to h) where each square is a wall with probability p.
function randomGrid(rng, h, w, p) {
  const g = [];
  for (let i = 0; i < h; i++) {
    const row = [];
    for (let j = 0; j < w; j++) row.push(rng.bool(p) ? '#' : '.');
    g.push(row);
  }
  return g;
}

// Even rows are corridors; odd rows are walls with one gap, alternately at the right and the left end, so the
// floor forms one long winding path.
function snakeGrid(h, w) {
  const g = [];
  for (let i = 0; i < h; i++) {
    const row = [];
    for (let j = 0; j < w; j++) row.push(i % 2 === 0 || (i % 4 === 1 ? j === w - 1 : j === 0) ? '.' : '#');
    g.push(row);
  }
  return g;
}

// The far end of snakeGrid's path: [row, column].
function snakeEnd(h, w) {
  const last = h % 2 ? h - 1 : h - 2;
  return [last, (last / 2) % 2 ? 0 : w - 1];
}

const show = (g) => `${g.length} ${g[0].length}\n${g.map((r) => r.join('')).join('\n')}\n`;

    // Random walls, A on a random square and `monsters` monsters on random squares.
    export function random(rng, { n, nMin, m, mMin, p = 0.25, monsters = 2 }) {
      const h = nMin ? rng.int(nMin, n) : n;
      const w = m ? (mMin ? rng.int(mMin, m) : m) : h;
      const g = randomGrid(rng, h, w, p), cells = h * w;
      const a = rng.int(0, cells - 1);
      for (let k = 0; k < monsters; k++) {
        const x = rng.int(0, cells - 1);
        g[Math.floor(x / w)][x % w] = 'M';
      }
      g[Math.floor(a / w)][a % w] = 'A';
      return show(g);
    }

    // Walls around the whole map except one gap, A in the middle, monsters on random inner squares.
    export function walled(rng, { n, m, p = 0.2, monsters = 3 }) {
      const w = m ?? n, g = randomGrid(rng, n, w, p);
      for (let i = 0; i < n; i++) g[i][0] = g[i][w - 1] = '#';
      for (let j = 0; j < w; j++) g[0][j] = g[n - 1][j] = '#';
      const side = rng.int(0, 3);
      if (side === 0) g[0][rng.int(1, w - 2)] = '.';
      else if (side === 1) g[n - 1][rng.int(1, w - 2)] = '.';
      else if (side === 2) g[rng.int(1, n - 2)][0] = '.';
      else g[rng.int(1, n - 2)][w - 1] = '.';
      for (let k = 0; k < monsters; k++) g[rng.int(1, n - 2)][rng.int(1, w - 2)] = 'M';
      g[n >> 1][w >> 1] = 'A';
      return show(g);
    }

    // A race to the only exit, in the middle of the right wall. A starts next to the left wall (w − 2 steps from
    // the exit) and one monster stands on row 1, placed so that it reaches the exit `slack` steps after A could.
    export function race(rng, { n, m, slack = 1 }) {
      const w = m ?? n, g = [];
      for (let i = 0; i < n; i++) {
        const row = [];
        for (let j = 0; j < w; j++) row.push(i === 0 || j === 0 || i === n - 1 || j === w - 1 ? '#' : '.');
        g.push(row);
      }
      const r = n >> 1;
      g[r][w - 1] = '.';
      g[r][1] = 'A';
      g[1][r - slack] = 'M';
      return show(g);
    }
