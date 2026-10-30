const KEY = 1048576;

// k distinct random pairs.
export function random(rng, { n, nMin, m, mMin, k }) {
  const boys = nMin ? rng.int(nMin, n) : n, girls = mMin ? rng.int(mMin, m) : m;
  const total = Math.min(k, boys * girls), seen = new Set(), lines = [];
  while (lines.length < total) {
    const a = rng.int(1, boys), b = rng.int(1, girls);
    if (seen.has(a * KEY + b)) continue;
    seen.add(a * KEY + b);
    lines.push(`${a} ${b}`);
  }
  return `${boys} ${girls} ${total}\n${lines.join('\n')}\n`;
}

// A hidden perfect matching (boy i with girl p(i)) plus random pairs: the answer is min(n, m), but greedy
// choices often block it.
export function hidden(rng, { n, k }) {
  const p = rng.perm(n, 1), seen = new Set(), lines = [];
  const add = (a, b) => {
    if (seen.has(a * KEY + b)) return;
    seen.add(a * KEY + b);
    lines.push(`${a} ${b}`);
  };
  for (let a = 1; a <= n; a++) add(a, p[a - 1]);
  while (lines.length < k) add(rng.int(1, n), rng.int(1, n));
  rng.shuffle(lines);
  return `${n} ${n} ${lines.length}\n${lines.join('\n')}\n`;
}
