// m random flights between different cities (parallel flights allowed).
export function random(rng, { n, nMin, m }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const lines = [];
  while (lines.length < m) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b) lines.push(`${a} ${b}`);
  }
  return `${len} ${m}\n${lines.join('\n')}\n`;
}

// Every flight between two different cities, `copies` times: the most routes.
export function complete(rng, { n, copies = 1 }) {
  const lines = [];
  for (let c = 0; c < copies; c++) for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (a !== b) lines.push(`${a} ${b}`);
  rng.shuffle(lines);
  return `${n} ${lines.length}\n${lines.join('\n')}\n`;
}
