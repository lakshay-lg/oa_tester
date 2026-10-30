const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

export function random(rng, { n, nMin, q, qMin, lo = -1000000000, hi = 1000000000, wide = 0, shape = 'random' }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const x = rng.ints(len, lo, hi);
  if (shape === 'increasing') x.sort((u, v) => u - v);
  if (shape === 'decreasing') x.sort((u, v) => v - u);
  return `${len} ${cnt}\n${x.join(' ')}\n${ranges(rng, len, cnt, wide).join('\n')}\n`;
}
