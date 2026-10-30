const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Values in [1, hi]; position ranges as usual, value ranges random in [1, hi] (vwide = 1: they cover the
// middle half of [1, hi]).
export function random(rng, { n, nMin, q, qMin, hi = 1000000000, wide = 0, vwide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const qs = rng.array(cnt, () => {
    const [a, b] = range(rng, len, wide), [c, d] = range(rng, hi, vwide);
    return `${a} ${b} ${c} ${d}`;
  });
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${qs.join('\n')}\n`;
}
