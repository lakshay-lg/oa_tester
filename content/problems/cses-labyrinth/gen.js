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

    // Puts A and B on two different squares (cell indices a and b, or random ones).
    function placeAB(rng, g, a, b) {
      const w = g[0].length, total = g.length * w;
      const ia = a ?? rng.int(0, total - 1);
      let ib = b;
      if (ib === undefined) {
        ib = rng.int(0, total - 2);
        if (ib >= ia) ib++;
      }
      g[Math.floor(ia / w)][ia % w] = 'A';
      g[Math.floor(ib / w)][ib % w] = 'B';
      return g;
    }

    export function random(rng, { n, nMin, m, mMin, p = 0.3 }) {
      const h = nMin ? rng.int(nMin, n) : n;
      let w = m ? (mMin ? rng.int(mMin, m) : m) : h;
      if (h * w < 2) w = 2;
      return show(placeAB(rng, randomGrid(rng, h, w, p)));
    }

    // A in the top-left corner, B in the bottom-right corner.
    export function corners(rng, { n, m, p = 0 }) {
      const w = m ?? n;
      return show(placeAB(rng, randomGrid(rng, n, w, p), 0, n * w - 1));
    }

    // A and B at the two ends of one long winding corridor.
    export function snake(rng, { n, m }) {
      const w = m ?? n, g = snakeGrid(n, w), [r, c] = snakeEnd(n, w);
      g[0][0] = 'A';
      g[r][c] = 'B';
      return show(g);
    }

    // B walled in on all four sides in the middle of the map: no path.
    export function enclosed(rng, { n, m, p = 0.2 }) {
      const w = m ?? n, g = randomGrid(rng, n, w, p), r = n >> 1, c = w >> 1;
      for (const [di, dj] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) g[r + di][c + dj] = '#';
      g[r][c] = 'B';
      g[0][0] = 'A';
      return show(g);
    }
