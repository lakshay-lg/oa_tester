export function random(rng, { n, nMin, lo = 1, hi = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return `${len}\n${rng.ints(len, lo, hi).join(' ')}\n`;
}

// Every coin is at most the current reachable bound, so no gap appears until the total.
export function dense(rng, { n }) {
  const coins = [];
  let s = 1;
  for (let i = 0; i < n; i++) { const c = rng.int(1, Math.min(s, 1000000000)); coins.push(c); s += c; }
  return `${n}\n${rng.shuffle(coins).join(' ')}\n`;
}
