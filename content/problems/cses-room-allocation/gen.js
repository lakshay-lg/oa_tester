export function random(rng, { n, nMin, maxDay = 1000000000, maxLen }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const lines = [];
  for (let i = 0; i < len; i++) {
    const a = rng.int(1, maxDay);
    const b = Math.min(maxDay, a + rng.int(0, maxLen ?? maxDay));
    lines.push(`${a} ${b}`);
  }
  return `${len}\n${lines.join('\n')}\n`;
}
