// m random roads between different cities (the same road may be built twice).
export function random(rng, { n, nMin, m }) {
  const len = Math.max(2, nMin ? rng.int(nMin, n) : n);
  const lines = [];
  while (lines.length < m) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b) lines.push(`${a} ${b}`);
  }
  return `${len} ${m}\n${lines.join('\n')}\n`;
}

// Roads v – v + 1 in order (one long chain growing from one end), then random roads.
export function chain(rng, { n, m }) {
  const lines = [];
  for (let v = 1; v < n && lines.length < m; v++) lines.push(`${v} ${v + 1}`);
  while (lines.length < m) {
    const a = rng.int(1, n), b = rng.int(1, n);
    if (a !== b) lines.push(`${a} ${b}`);
  }
  return `${n} ${m}\n${lines.join('\n')}\n`;
}
