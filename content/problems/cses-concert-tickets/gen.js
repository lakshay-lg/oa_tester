export function random(rng, { n, m = n, nMin, maxV }) {
  const a = nMin ? rng.int(nMin, n) : n;
  const b = nMin ? rng.int(nMin, m) : m;
  return `${a} ${b}\n${rng.ints(a, 1, maxV).join(' ')}\n${rng.ints(b, 1, maxV).join(' ')}\n`;
}
