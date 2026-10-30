const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// mode: 'random' positions, 'front' (always 1), 'back' (always the last) or 'middle'.
export function random(rng, { n, nMin, lo = 1, hi = 1000000000, mode = 'random' }) {
  const len = size(rng, n, nMin);
  const p = rng.array(len, (i) => {
    const k = len - i;  // current length
    return mode === 'front' ? 1 : mode === 'back' ? k : mode === 'middle' ? (k + 1) >> 1 : rng.int(1, k);
  });
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n${p.join(' ')}\n`;
}
