export function random(rng, { n, nMin, maxDay = 1000000000, maxLen, pMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const lines = [];
  for (let i = 0; i < len; i++) {
    const a = rng.int(1, maxDay);
    const b = Math.min(maxDay, a + rng.int(0, maxLen ?? maxDay));
    lines.push(`${a} ${b} ${rng.int(1, pMax)}`);
  }
  return `${len}\n${lines.join('\n')}\n`;
}

// n one-day projects on different days, each paying 10⁹.
export function disjoint(rng, { n }) {
  const lines = [];
  for (let i = 1; i <= n; i++) lines.push(`${2 * i} ${2 * i} 1000000000`);
  return `${n}\n${rng.shuffle(lines).join('\n')}\n`;
}
