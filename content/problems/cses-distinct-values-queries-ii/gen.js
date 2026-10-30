const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Values in [1, hi]; updates "1 k u" with probability upd, otherwise questions "2 a b" (maxLen: ranges no
// longer than that, so YES answers stay common with small hi). The last query is always a question.
export function random(rng, { n, nMin, q, qMin, hi = 1000000000, upd = 0.5, wide = 0, maxLen = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const question = () => {
    if (!maxLen) return range(rng, len, wide);
    const a = rng.int(1, len);
    return [a, Math.min(len, a + rng.int(0, maxLen - 1))];
  };
  const lines = rng.array(cnt, (i) => (i < cnt - 1 && rng.bool(upd) ? `1 ${rng.int(1, len)} ${rng.int(1, hi)}` : `2 ${question().join(' ')}`));
  return `${len} ${cnt}\n${rng.ints(len, 1, hi).join(' ')}\n${lines.join('\n')}\n`;
}

// A permutation of 1 … n (all distinct), with updates that mostly swap values in place: long YES ranges
// that a duplicate occasionally breaks.
export function permutation(rng, { n, q, upd = 0.5, wide = 1 }) {
  const cnt = q ?? n;
  const lines = rng.array(cnt, (i) => (i < cnt - 1 && rng.bool(upd) ? `1 ${rng.int(1, n)} ${rng.int(1, n)}` : `2 ${range(rng, n, wide).join(' ')}`));
  return `${n} ${cnt}\n${rng.perm(n, 1).join(' ')}\n${lines.join('\n')}\n`;
}
