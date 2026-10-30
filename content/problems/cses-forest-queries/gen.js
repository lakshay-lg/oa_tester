const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// n × n map with trees at density p, and q rectangles (wide = 1: each covers the middle of the map).
export function random(rng, { n, nMin, q, qMin, p = 0.5, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? 200000 : size(rng, q, qMin);
  const rows = rng.array(len, () => rng.array(len, () => (rng.bool(p) ? '*' : '.')).join(''));
  const qs = rng.array(cnt, () => {
    const [y1, y2] = range(rng, len, wide), [x1, x2] = range(rng, len, wide);
    return `${y1} ${x1} ${y2} ${x2}`;
  });
  return `${len} ${cnt}\n${rows.join('\n')}\n${qs.join('\n')}\n`;
}
