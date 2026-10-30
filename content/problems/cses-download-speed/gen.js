// m random connections between different computers (parallel connections allowed), speeds in [1, cMax].
export function random(rng, { n, nMin, m, cMax = 1000000000 }) {
  const len = Math.max(2, nMin ? rng.int(nMin, n) : n);
  const lines = [];
  while (lines.length < m) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a !== b) lines.push(`${a} ${b} ${rng.int(1, cMax)}`);
  }
  return `${len} ${m}\n${lines.join('\n')}\n`;
}

// Computers in `layers` layers between 1 and n, connections only from one layer to the next: many paths
// that compete for the same connections.
export function layered(rng, { n, m, layers = 10, cMax = 1000000000 }) {
  const mid = rng.perm(n - 2, 2), per = Math.max(1, Math.floor(mid.length / layers)), L = [[1]];
  for (let i = 0; i < mid.length; i += per) L.push(mid.slice(i, i + per));
  L.push([n]);
  const lines = [];
  for (let k = 0; k + 1 < L.length; k++) lines.push(`${rng.pick(L[k])} ${rng.pick(L[k + 1])} ${rng.int(1, cMax)}`);
  while (lines.length < m) {
    const k = rng.int(0, L.length - 2);
    lines.push(`${rng.pick(L[k])} ${rng.pick(L[k + 1])} ${rng.int(1, cMax)}`);
  }
  return `${n} ${lines.length}\n${lines.join('\n')}\n`;
}
