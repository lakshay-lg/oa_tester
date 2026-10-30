// Random roads (parallel roads allowed) among `comps` separate groups of cities, so some questions have no
// answer; q random questions.
export function random(rng, { n, nMin, m, q, comps = 1, cMax = 1000000000 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const group = rng.array(len + 1, () => rng.int(1, comps));
  const members = Array.from({ length: comps + 1 }, () => []);
  for (let v = 1; v <= len; v++) members[group[v]].push(v);
  const lines = [];
  for (let tries = 0; lines.length < m && tries < 50 * m; tries++) {
    const g = members[rng.int(1, comps)];
    if (g.length < 2) continue;
    const a = g[rng.int(0, g.length - 1)], b = g[rng.int(0, g.length - 1)];
    if (a !== b) lines.push(`${a} ${b} ${rng.int(1, cMax)}`);
  }
  if (!lines.length) lines.push(`1 ${len > 1 ? 2 : 1} ${rng.int(1, cMax)}`);
  const qs = rng.array(q, () => `${rng.int(1, len)} ${rng.int(1, len)}`);
  return `${len} ${lines.length} ${q}\n${lines.join('\n')}\n${qs.join('\n')}\n`;
}

// A path 1 – 2 – … – n with long roads: distances up to about 5·10¹¹.
export function path(rng, { n, q }) {
  const lines = [];
  for (let v = 1; v < n; v++) lines.push(`${v} ${v + 1} ${rng.int(900000000, 1000000000)}`);
  const qs = rng.array(q, () => `${rng.int(1, n)} ${rng.int(1, n)}`);
  return `${n} ${lines.length} ${q}\n${lines.join('\n')}\n${qs.join('\n')}\n`;
}
