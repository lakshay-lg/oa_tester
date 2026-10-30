const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Progressions "1 a b" with probability upd, otherwise sums "2 a b" (the last query is a sum).
export function random(rng, { n, nMin, q, qMin, hi = 1000000, upd = 0.5, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const lines = rng.array(cnt, (i) => `${i < cnt - 1 && rng.bool(upd) ? 1 : 2} ${range(rng, len, wide).join(' ')}`);
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${lines.join('\n')}\n`;
}
