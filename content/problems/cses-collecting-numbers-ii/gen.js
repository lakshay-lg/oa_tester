export function random(rng, { n, m = n, nMin, near = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const ops = nMin ? rng.int(1, m) : m;
  const lines = [];
  for (let i = 0; i < ops; i++) {
    const a = rng.int(1, len);
    const b = near ? Math.min(len, Math.max(1, a + rng.int(-1, 1))) : rng.int(1, len);
    lines.push(`${a} ${b}`);
  }
  return `${len} ${ops}\n${rng.perm(len, 1).join(' ')}\n${lines.join('\n')}\n`;
}
