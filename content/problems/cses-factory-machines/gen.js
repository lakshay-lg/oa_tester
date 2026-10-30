export function random(rng, { n, nMin, t, tMax = 1000000000, kMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const products = t ?? rng.int(1, tMax);
  return `${len} ${products}\n${rng.ints(len, 1, kMax).join(' ')}\n`;
}

// Every machine takes k seconds.
export function same(rng, { n, t, k }) {
  return `${n} ${t}\n${Array(n).fill(k).join(' ')}\n`;
}

// One slow machine and n − 1 fast ones: with max(k)·t as the upper bound, unchecked sums overflow.
export function oneSlow(rng, { n, t = 1000000000 }) {
  const k = Array(n).fill(1);
  k[rng.int(0, n - 1)] = 1000000000;
  return `${n} ${t}\n${k.join(' ')}\n`;
}
