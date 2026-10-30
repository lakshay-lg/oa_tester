const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Salaries in [1, hi]; changes "! k x" with probability upd, otherwise questions "? a b" with a ≤ b ≤ hi
// (the last query is always a question).
export function random(rng, { n, nMin, q, qMin, hi = 1000000000, upd = 0.5 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const lines = rng.array(cnt, (i) => {
    if (i < cnt - 1 && rng.bool(upd)) return `! ${rng.int(1, len)} ${rng.int(1, hi)}`;
    let a = rng.int(1, hi), b = rng.int(1, hi);
    return a <= b ? `? ${a} ${b}` : `? ${b} ${a}`;
  });
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${lines.join('\n')}\n`;
}
