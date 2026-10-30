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

    export function random(rng, { n, nMin, m, mMin, p = 0.4 }) {
      const h = nMin ? rng.int(nMin, n) : n;
      const w = m ? (mMin ? rng.int(mMin, m) : m) : h;
      return show(randomGrid(rng, h, w, p));
    }

    // kind: 'open' (all floor), 'checker' (no two floor squares touch) or 'snake' (one winding room).
    export function pattern(rng, { n, m, kind }) {
      const w = m ?? n;
      if (kind === 'snake') return show(snakeGrid(n, w));
      const g = [];
      for (let i = 0; i < n; i++) {
        const row = [];
        for (let j = 0; j < w; j++) row.push(kind === 'open' ? '.' : (i + j) % 2 ? '#' : '.');
        g.push(row);
      }
      return show(g);
    }
