// Any negative cycle is accepted. Whether one exists comes from the reference output: NO is short and always
// stored, so a missing expected output (a long YES answer, stored only as a hash) means a cycle exists.
export function check({ input, output, expected }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const exists = expected == null || expected.trim().split(/\s+/)[0] === 'YES';
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!exists) return out.length === 1 && out[0] === 'NO' ? true : { ok: false, message: 'there is no negative cycle, so the answer is NO' };
  if (out[0] !== 'YES') return { ok: false, message: 'a negative cycle exists, so the first line must be YES' };
  const cyc = out.slice(1).map(Number);
  if (cyc.length < 2 || cyc[0] !== cyc[cyc.length - 1]) return { ok: false, message: 'the cycle must end at the node it starts from' };
  const seen = new Set();
  for (let i = 0; i + 1 < cyc.length; i++) {
    if (!(cyc[i] >= 1 && cyc[i] <= n)) return { ok: false, message: `node ${cyc[i]} does not exist` };
    if (seen.has(cyc[i])) return { ok: false, message: `node ${cyc[i]} appears twice in the cycle` };
    seen.add(cyc[i]);
  }
  const cheapest = new Map();  // cheapest edge for every (a, b)
  for (let i = 0; i < m; i++) {
    const k = t[2 + 3 * i] * 4096 + t[3 + 3 * i], c = t[4 + 3 * i];
    if (!cheapest.has(k) || c < cheapest.get(k)) cheapest.set(k, c);
  }
  let total = 0;
  for (let i = 0; i + 1 < cyc.length; i++) {
    const c = cheapest.get(cyc[i] * 4096 + cyc[i + 1]);
    if (c === undefined) return { ok: false, message: `there is no edge from ${cyc[i]} to ${cyc[i + 1]}` };
    total += c;
  }
  return total < 0 ? true : { ok: false, message: `the cycle's total length is ${total}, not negative` };
}
