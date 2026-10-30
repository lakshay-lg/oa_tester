const KEY = 1048576;
const key = (a, b) => (a < b ? a * KEY + b : b * KEY + a);

// m random streets (no repeats). tree = 1 first joins all crossings with a random spanning tree.
export function random(rng, { n, nMin, m, tree = 1 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const order = rng.perm(len, 1), lines = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(key(a, b))) return;
    seen.add(key(a, b));
    lines.push(`${a} ${b}`);
  };
  if (tree) for (let i = 1; i < len; i++) add(order[i], order[rng.int(0, i - 1)]);
  const target = Math.min(Math.max(lines.length, m), (len * (len - 1)) / 2);
  for (let tries = 0; lines.length < target && tries < 50 * target; tries++) add(rng.int(1, len), rng.int(1, len));
  if (!lines.length) add(1, len);
  rng.shuffle(lines);
  return `${len} ${lines.length}\n${lines.join('\n')}\n`;
}

// Two dense halves around 1 and n joined by `bridges` streets: the bridges are the cut.
export function halves(rng, { n, m, bridges = 5 }) {
  const mid = rng.perm(n - 2, 2), half = mid.length >> 1;
  const parts = [[1, ...mid.slice(0, half)], [n, ...mid.slice(half)]], lines = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(key(a, b))) return false;
    seen.add(key(a, b));
    lines.push(`${a} ${b}`);
    return true;
  };
  for (let k = 0; k < bridges;) if (add(rng.pick(parts[0]), rng.pick(parts[1]))) k++;
  for (let tries = 0; lines.length < m && tries < 50 * m; tries++) {
    const p = parts[rng.int(0, 1)];
    add(rng.pick(p), rng.pick(p));
  }
  rng.shuffle(lines);
  return `${n} ${lines.length}\n${lines.join('\n')}\n`;
}
