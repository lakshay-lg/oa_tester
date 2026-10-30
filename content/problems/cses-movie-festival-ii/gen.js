export function random(rng, { n, nMin, k, kMax, maxT = 1000000000, maxLen }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const members = Math.min(len, k ?? rng.int(1, Math.min(len, kMax ?? len)));
  const lines = [];
  for (let i = 0; i < len; i++) {
    const a = rng.int(1, maxT - 1);
    const b = Math.min(maxT, a + rng.int(1, maxLen ?? maxT));
    lines.push(`${a} ${b}`);
  }
  return `${len} ${members}\n${lines.join('\n')}\n`;
}
