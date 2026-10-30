export function random(rng, { n, nMin, aMax = 1000000, dMax = 1000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const lines = [];
  for (let i = 0; i < len; i++) lines.push(`${rng.int(1, aMax)} ${rng.int(1, dMax)}`);
  return `${len}\n${lines.join('\n')}\n`;
}

// Every task as long as possible with the earliest deadline: the most negative answer.
export function worst(rng, { n }) {
  return `${n}\n${Array(n).fill('1000000 1').join('\n')}\n`;
}
