export function random(rng, { n, nMin, maxT = 1000000000, maxLen }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const lines = [];
  for (let i = 0; i < len; i++) {
    const a = rng.int(1, maxT - 1);
    const b = maxLen ? Math.min(maxT, a + rng.int(1, maxLen)) : rng.int(a + 1, maxT);
    lines.push(`${a} ${b}`);
  }
  return `${len}\n${lines.join('\n')}\n`;
}
