// All 2n times distinct: draw them without repeats, then pair them up.
export function random(rng, { n, nMin, maxT = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const times = rng.distinct(2 * len, 1, Math.max(maxT, 2 * len));
  const lines = [];
  for (let i = 0; i < len; i++) {
    const a = times[2 * i], b = times[2 * i + 1];
    lines.push(a < b ? `${a} ${b}` : `${b} ${a}`);
  }
  return `${len}\n${lines.join('\n')}\n`;
}

// Everyone overlaps: arrivals all before every departure.
export function nested(rng, { n }) {
  const lines = [];
  for (let i = 0; i < n; i++) lines.push(`${i + 1} ${2 * n - i}`);
  return `${n}\n${rng.shuffle(lines).join('\n')}\n`;
}
