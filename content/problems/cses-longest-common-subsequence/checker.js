// Any longest common subsequence is accepted: the checker computes the optimal length itself and checks that
// the printed values appear, in order, in both arrays.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0], m = t[1];
  const a = t.slice(2, 2 + n), b = t.slice(2 + n, 2 + n + m);
  let prev = new Int32Array(m + 1), cur = new Int32Array(m + 1);
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    [prev, cur] = [cur, prev];
  }
  const best = prev[m];
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (!out.length) return { ok: false, message: 'empty output' };
  const k = Number(out[0]);
  if (k !== best) return { ok: false, message: `length ${out[0]}, but the longest common subsequence has length ${best}` };
  if (out.length !== k + 1) return { ok: false, message: `expected ${k} values after the length, got ${out.length - 1}` };
  const seq = out.slice(1).map(Number);
  const inside = (arr) => { let p = 0; for (const v of arr) if (p < seq.length && v === seq[p]) p++; return p === seq.length; };
  if (!inside(a)) return { ok: false, message: 'the printed values are not a subsequence of the first array' };
  if (!inside(b)) return { ok: false, message: 'the printed values are not a subsequence of the second array' };
  return true;
}
