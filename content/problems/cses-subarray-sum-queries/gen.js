const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Values and changes in [lo, hi] (m defaults to n).
export function random(rng, { n, nMin, m, mMin, lo = -1000000000, hi = 1000000000 }) {
  const len = size(rng, n, nMin), cnt = m === undefined ? len : size(rng, m, mMin);
  const lines = rng.array(cnt, () => `${rng.int(1, len)} ${rng.int(lo, hi)}`);
  return `${len} ${cnt}\n${rng.ints(len, lo, hi).join(' ')}\n${lines.join('\n')}\n`;
}
