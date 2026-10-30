const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// n × n map at tree density p; switches "1 y x" with probability upd, otherwise rectangles (the last query
// is always a rectangle). q defaults to 2·10⁵.
export function random(rng, { n, nMin, q, qMin, p = 0.5, upd = 0.5, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? 200000 : size(rng, q, qMin);
  const rows = rng.array(len, () => rng.array(len, () => (rng.bool(p) ? '*' : '.')).join(''));
  const lines = rng.array(cnt, (i) => {
    if (i < cnt - 1 && rng.bool(upd)) return `1 ${rng.int(1, len)} ${rng.int(1, len)}`;
    const [y1, y2] = range(rng, len, wide), [x1, x2] = range(rng, len, wide);
    return `2 ${y1} ${x1} ${y2} ${x2}`;
  });
  return `${len} ${cnt}\n${rows.join('\n')}\n${lines.join('\n')}\n`;
}
