// Each cell is a trap with probability p. The two corners stay free unless corners = 1.
export function random(rng, { n, nMin, p = 0.2, corners = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const rows = [];
  for (let i = 0; i < len; i++) {
    let row = '';
    for (let j = 0; j < len; j++) {
      const corner = (i === 0 && j === 0) || (i === len - 1 && j === len - 1);
      row += !corners && corner ? '.' : rng.bool(p) ? '*' : '.';
    }
    rows.push(row);
  }
  return `${len}\n${rows.join('\n')}\n`;
}
