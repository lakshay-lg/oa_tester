export function random(rng, { n, m = n, nMin, maxV, k }) {
  const a = nMin ? rng.int(nMin, n) : n;
  const b = nMin ? rng.int(nMin, m) : m;
  const kk = k ?? rng.int(0, Math.max(0, Math.floor(maxV / 4)));
  return `${a} ${b} ${kk}\n${rng.ints(a, 1, maxV).join(' ')}\n${rng.ints(b, 1, maxV).join(' ')}\n`;
}
