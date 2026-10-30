// plant: 1 to hide a solution at random positions.
export function random(rng, { n, nMin, maxV = 1000000000, x, plant = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const target = x ?? rng.int(3, maxV);
  const a = rng.ints(len, 1, maxV);
  if (plant && len >= 3) {
    const pos = rng.sample([...Array(len).keys()], 3);
    let rest = target;
    for (let p = 0; p < 3 - 1; p++) {
      const v = rng.int(1, rest - (3 - 1 - p));
      a[pos[p]] = v;
      rest -= v;
    }
    a[pos[3 - 1]] = rest;
  }
  return `${len} ${target}\n${a.join(' ')}\n`;
}

// Every value is at least 333333334, so all 3-value sums exceed x = 10⁹, except a planted set at the very end.
export function none(rng, { n, plantLast = 0 }) {
  const x = 1000000000;
  const a = rng.ints(n, 333333334, 1000000000);
  if (plantLast) {
    let rest = x;
    for (let p = 0; p < 3 - 1; p++) { a[n - 3 + p] = p + 1; rest -= p + 1; }
    a[n - 1] = rest;
  }
  return `${n} ${x}\n${a.join(' ')}\n`;
}
