const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// scale 'log': values spread evenly over the levels (1 … 2^30), so long runs of coins chain together;
// 'uniform': values uniform in [1, hi].
export function random(rng, { n, nMin, q, qMin, hi = 1000000000, scale = 'log', wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const value = () => (scale === 'log' ? rng.int(1, Math.min(hi, 2 ** rng.int(0, 30))) : rng.int(1, hi));
  return `${len} ${cnt}\n${rng.array(len, value).join(' ')}\n${ranges(rng, len, cnt, wide).join('\n')}\n`;
}
