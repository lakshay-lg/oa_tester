// plant: 1 to hide a solution at random positions, 0 to leave it to chance.
export function random(rng, { n, nMin, maxV = 1000000000, x, plant = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const target = x ?? rng.int(2, maxV);
  const a = rng.ints(len, 1, maxV);
  if (plant && len >= 2) {
    const [i, j] = rng.sample([...Array(len).keys()], 2);
    const v = rng.int(1, target - 1);
    a[i] = v; a[j] = target - v;
  }
  return `${len} ${target}\n${a.join(' ')}\n`;
}

// Large values only: every pair sums above x, except possibly one planted pair at the very end.
export function none(rng, { n, plantLast = 0 }) {
  const x = 1000000000;
  const a = rng.ints(n, 500000001, 1000000000);
  if (plantLast) { a[n - 2] = 1; a[n - 1] = x - 1; }
  return `${n} ${x}\n${a.join(' ')}\n`;
}
