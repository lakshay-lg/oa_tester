// n distinct ranges [x, y] with 1 ≤ x < y ≤ maxC.
export function random(rng, { n, nMin, maxC = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const seen = new Set();
  const lines = [];
  while (lines.length < len) {
    const a = rng.int(1, maxC - 1), b = rng.int(a + 1, maxC);
    const key = `${a} ${b}`;
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(`${a} ${b}`);
  }
  return `${len}\n${lines.join('\n')}\n`;
}

// Chains of nested ranges: [i, 2n − i] plus noise, so counts get large.
export function nested(rng, { n }) {
  const lines = [];
  for (let i = 1; i <= n; i++) lines.push(`${i} ${2 * n + 1 - i}`);
  return `${n}\n${rng.shuffle(lines).join('\n')}\n`;
}
