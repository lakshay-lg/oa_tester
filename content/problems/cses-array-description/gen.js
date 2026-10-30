// A random valid array with each value hidden (0) with probability p, so the answer is positive.
// broken = 1 overwrites one value with a random number, which usually makes the answer 0.
export function random(rng, { n, nMin, m, mMax = 100, p = 0.5, broken = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const hi = m ?? rng.int(1, mMax);
  const a = [rng.int(1, hi)];
  for (let i = 1; i < len; i++) a.push(Math.min(hi, Math.max(1, a[i - 1] + rng.int(-1, 1))));
  const x = a.map((v) => (rng.bool(p) ? 0 : v));
  if (broken) x[rng.int(0, len - 1)] = rng.int(1, hi);
  return `${len} ${hi}\n${x.join(' ')}\n`;
}
