export function random(rng, { n, nMin, alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const rows = [];
  for (let i = 0; i < len; i++) rows.push(rng.string(len, alphabet));
  return `${len}\n${rows.join('\n')}\n`;
}
