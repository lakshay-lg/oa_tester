const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Random hotels and groups (m defaults to n).
export function random(rng, { n, nMin, m, mMin, lo = 1, hi = 1000000000, rlo = 1, rhi = 1000000000 }) {
  const len = size(rng, n, nMin), cnt = m === undefined ? len : size(rng, m, mMin);
  return `${len} ${cnt}\n${rng.ints(len, lo, hi).join(' ')}\n${rng.ints(cnt, rlo, rhi).join(' ')}\n`;
}

// Tiny hotels followed by `big` huge ones at the end: every group passes almost the whole street.
export function tail(rng, { n, m, big = 3 }) {
  const cnt = m ?? n;
  const h = rng.array(n, (i) => (i >= n - big ? 1000000000 : rng.int(1, 5)));
  return `${n} ${cnt}\n${h.join(' ')}\n${rng.ints(cnt, 6, 1000).join(' ')}\n`;
}
