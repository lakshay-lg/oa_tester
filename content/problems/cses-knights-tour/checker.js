// Any tour is accepted: the numbers 1 … 64 once each, 1 on the starting square, consecutive numbers a knight's
// move apart.
export function check({ input, output }) {
  const [x, y] = input.trim().split(/\s+/).map(Number);
  const v = output.trim().split(/\s+/).filter(Boolean).map(Number);
  if (v.length !== 64) return { ok: false, message: `expected 64 numbers, got ${v.length}` };
  const at = new Array(65).fill(-1);
  for (let i = 0; i < 64; i++) {
    if (!(v[i] >= 1 && v[i] <= 64) || at[v[i]] !== -1) return { ok: false, message: 'the grid must contain each of 1 … 64 exactly once' };
    at[v[i]] = i;
  }
  if (at[1] !== (y - 1) * 8 + (x - 1)) return { ok: false, message: `1 must be on the starting square (column ${x}, row ${y})` };
  for (let k = 1; k < 64; k++) {
    const r1 = Math.floor(at[k] / 8), c1 = at[k] % 8, r2 = Math.floor(at[k + 1] / 8), c2 = at[k + 1] % 8;
    const dr = Math.abs(r1 - r2), dc = Math.abs(c1 - c2);
    if (!((dr === 1 && dc === 2) || (dr === 2 && dc === 1))) return { ok: false, message: `${k} and ${k + 1} are not a knight's move apart` };
  }
  return true;
}
