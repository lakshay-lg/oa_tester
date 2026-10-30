const size = (rng, n, nMin) => (nMin ? rng.int(nMin, n) : n);

function range(rng, n, wide) {
  if (wide) return [rng.int(1, Math.max(1, n >> 2)), rng.int(n - (n >> 2), n)];
  let a = rng.int(1, n), b = rng.int(1, n);
  return a <= b ? [a, b] : [b, a];
}

const ranges = (rng, n, q, wide = 0) => rng.array(q, () => range(rng, n, wide).join(' '));

// Movies of length 1 … maxLen within [1, T]; visits are ranges of times (wide = 1: long visits).
export function random(rng, { n, nMin, q, qMin, T = 1000000, maxLen = 1000, wide = 0 }) {
  const len = size(rng, n, nMin), cnt = q === undefined ? len : size(rng, q, qMin);
  const movies = rng.array(len, () => {
    const a = rng.int(1, T - 1);
    return `${a} ${Math.min(T, a + rng.int(1, maxLen))}`;
  });
  const visits = rng.array(cnt, () => {
    let [a, b] = range(rng, T, wide);
    if (a === b) b < T ? b++ : a--;
    return `${a} ${b}`;
  });
  return `${len} ${cnt}\n${movies.join('\n')}\n${visits.join('\n')}\n`;
}
