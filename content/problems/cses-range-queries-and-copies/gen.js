const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Copies with probability copy, sets with probability upd, otherwise sums (the last query is a sum); every
// k names an existing array.
export function random(rng, { n, nMin, q, qMin, hi = 1000000000, copy = 0.2, upd = 0.4, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  let arrays = 1;
  const lines = rng.array(cnt, (i) => {
    const r = i < cnt - 1 ? rng.real(0, 1) : 1, k = rng.int(1, arrays);
    if (r < copy) { arrays++; return `3 ${k}`; }
    if (r < copy + upd) return `1 ${k} ${rng.int(1, len)} ${rng.int(1, hi)}`;
    return `2 ${k} ${range(rng, len, wide).join(' ')}`;
  });
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${lines.join('\n')}\n`;
}
