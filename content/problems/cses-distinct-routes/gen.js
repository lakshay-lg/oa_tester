const KEY = 1048576;

// m random teleporters, no repeated pairs and no loops.
export function random(rng, { n, nMin, m }) {
  const len = Math.max(2, nMin ? rng.int(nMin, n) : n);
  const total = Math.min(m, len * (len - 1)), seen = new Set(), lines = [];
  while (lines.length < total) {
    const a = rng.int(1, len), b = rng.int(1, len);
    if (a === b || seen.has(a * KEY + b)) continue;
    seen.add(a * KEY + b);
    lines.push(`${a} ${b}`);
  }
  return `${len} ${total}\n${lines.join('\n')}\n`;
}

// Rooms in layers between 1 and n with teleporters from each layer to the next (and some going back):
// many routes competing for the same teleporters.
export function layered(rng, { n, m, layers = 10, back = 0 }) {
  const mid = rng.perm(n - 2, 2), per = Math.max(1, Math.floor(mid.length / layers)), L = [[1]];
  for (let i = 0; i < mid.length; i += per) L.push(mid.slice(i, i + per));
  L.push([n]);
  const seen = new Set(), lines = [];
  const add = (a, b) => {
    if (a === b || seen.has(a * KEY + b)) return;
    seen.add(a * KEY + b);
    lines.push(`${a} ${b}`);
  };
  for (let k = 0; k + 1 < L.length; k++) add(rng.pick(L[k]), rng.pick(L[k + 1]));
  for (let tries = 0; lines.length < m && tries < 50 * m; tries++) {
    if (rng.bool(back)) {
      const k = rng.int(1, L.length - 1);
      add(rng.pick(L[k]), rng.pick(L[k - 1]));
    } else {
      const k = rng.int(0, L.length - 2);
      add(rng.pick(L[k]), rng.pick(L[k + 1]));
    }
  }
  rng.shuffle(lines);
  return `${n} ${lines.length}\n${lines.join('\n')}\n`;
}
