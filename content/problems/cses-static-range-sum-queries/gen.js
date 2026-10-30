const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// n values in [lo, hi] and q ranges (q defaults to n, so one size parameter scales both).
export function random(rng, { n, nMin, q, qMin, lo = 1, hi = 1000000000, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  return `${len} ${cnt}\n${rng.ints(len, lo, hi).join(' ')}\n${ranges(rng, len, cnt, wide).join('\n')}\n`;
}

// Sorted values (order = 1 increasing, -1 decreasing): the answer sits at one end of every range.
export function sorted(rng, { n, q, order = 1, lo = 1, hi = 1000000000, wide = 0 }) {
  const cnt = q ?? n, x = rng.ints(n, lo, hi).sort((a, b) => order * (a - b));
  return `${n} ${cnt}\n${x.join(' ')}\n${ranges(rng, n, cnt, wide).join('\n')}\n`;
}
