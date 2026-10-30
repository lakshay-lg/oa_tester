// Any valid answer is accepted: K distinct positions whose values sum to x, or IMPOSSIBLE when none exist.
const K = 4;
export function check({ input, output, expected }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], x = t[1], a = t.slice(2, 2 + n);
  const out = output.trim().split(/\s+/).filter(Boolean);
  const expImpossible = expected != null && expected.trim() === 'IMPOSSIBLE';
  if (out.length === 1 && out[0] === 'IMPOSSIBLE') {
    return expImpossible ? true : { ok: false, message: 'printed IMPOSSIBLE, but a solution exists' };
  }
  if (out.length !== K) return { ok: false, message: `expected ${K} positions or IMPOSSIBLE, got ${out.length} tokens` };
  const pos = out.map(Number);
  if (pos.some((p) => !Number.isInteger(p) || p < 1 || p > n)) return { ok: false, message: `positions must be integers between 1 and ${n}` };
  if (new Set(pos).size !== K) return { ok: false, message: 'positions must be distinct' };
  const sum = pos.reduce((s, p) => s + a[p - 1], 0);
  if (sum !== x) return { ok: false, message: `the values at ${pos.join(', ')} sum to ${sum}, not ${x}` };
  return true;
}
