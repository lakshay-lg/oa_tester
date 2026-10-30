const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Additions with probability add, assignments with probability set, otherwise sums (the last query is a sum).
export function random(rng, { n, nMin, q, qMin, hi = 1000000, add = 0.33, set = 0.33, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const lines = rng.array(cnt, (i) => {
    const r = i < cnt - 1 ? rng.real(0, 1) : 1, [a, b] = range(rng, len, wide);
    return r < add ? `1 ${a} ${b} ${rng.int(1, hi)}` : r < add + set ? `2 ${a} ${b} ${rng.int(1, hi)}` : `3 ${a} ${b}`;
  });
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${lines.join('\n')}\n`;
}
