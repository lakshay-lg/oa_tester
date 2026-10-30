// plant: 1 to hide a solution at random positions.
export function random(rng, { n, nMin, maxV = 1000000000, x, plant = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const target = x ?? rng.int(4, maxV);
  const a = rng.ints(len, 1, maxV);
  if (plant && len >= 4) {
    const pos = rng.sample([...Array(len).keys()], 4);
    let rest = target;
    for (let p = 0; p < 4 - 1; p++) {
      const v = rng.int(1, rest - (4 - 1 - p));
      a[pos[p]] = v;
      rest -= v;
    }
    a[pos[4 - 1]] = rest;
  }
  return `${len} ${target}\n${a.join(' ')}\n`;
}

// Every value is at least 250000001, so all 4-value sums exceed x = 10⁹, except a planted set at the very end.
export function none(rng, { n, plantLast = 0 }) {
  const x = 1000000000;
  const a = rng.ints(n, 250000001, 1000000000);
  if (plantLast) {
    let rest = x;
    for (let p = 0; p < 4 - 1; p++) { a[n - 4 + p] = p + 1; rest -= p + 1; }
    a[n - 1] = rest;
  }
  return `${n} ${x}\n${a.join(' ')}\n`;
}
