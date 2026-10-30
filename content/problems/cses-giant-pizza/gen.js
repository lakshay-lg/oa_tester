// Toppings in blocks of at most `block`; both wishes of a person name toppings of the same block. A hidden
// choice of toppings makes at least one wish of everyone true, unless bad = 1, which replaces the last four
// people with (x or y), (x or not y), (not x or y), (not x or not y) for two toppings of one block.
export function wishes(rng, { n, nMin, m, mMin, block = 1000, bad = 0 }) {
  const people = nMin ? rng.int(nMin, n) : n, tops = mMin ? rng.int(mMin, m) : m;
  const order = rng.perm(tops, 1), hidden = rng.array(tops + 1, () => rng.bool());
  const blockOf = (i) => Math.floor(i / block);
  const pick = (i) => {  // a topping of the same block as order[i]
    const b = blockOf(i), lo = b * block, hi = Math.min(tops, lo + block) - 1;
    return order[rng.int(lo, hi)];
  };
  const sign = (x, good) => ((hidden[x] === good) ? '+' : '-');  // the wish is true exactly when good
  const lines = [];
  for (let p = 0; p < people; p++) {
    const i = rng.int(0, tops - 1), x = order[i], y = pick(i);
    let g1 = rng.bool(), g2 = rng.bool();
    if (!g1 && !g2) g1 = true;
    lines.push(`${sign(x, g1)} ${x} ${sign(y, g2)} ${y}`);
  }
  if (bad && people >= 4) {
    const i = rng.int(0, tops - 1), x = order[i];
    let y = pick(i);
    if (y === x && tops > 1) y = order[(i + 1) % tops];
    const pairs = [['+', '+'], ['+', '-'], ['-', '+'], ['-', '-']];
    pairs.forEach(([s, t], k) => { lines[people - 4 + k] = `${s} ${x} ${t} ${y}`; });
  }
  return `${people} ${tops}\n${lines.join('\n')}\n`;
}
