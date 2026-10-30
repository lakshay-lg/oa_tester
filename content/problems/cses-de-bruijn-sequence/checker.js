// Any shortest bit string containing every n-bit string is accepted.
export function check({ input, output }) {
  const n = Number(input.trim());
  const s = output.trim(), want = (1 << n) + n - 1;
  if (s.length !== want) return { ok: false, message: `expected a string of length ${want}, got ${s.length}` };
  if (!/^[01]+$/.test(s)) return { ok: false, message: 'the string may only contain 0 and 1' };
  const seen = new Uint8Array(1 << n), mask = (1 << n) - 1;
  let v = 0;
  for (let i = 0; i < s.length; i++) {
    v = ((v << 1) | (s.charCodeAt(i) - 48)) & mask;
    if (i >= n - 1) seen[v] = 1;
  }
  for (let x = 0; x <= mask; x++) if (!seen[x]) return { ok: false, message: `the substring ${x.toString(2).padStart(n, '0')} is missing` };
  return true;
}
