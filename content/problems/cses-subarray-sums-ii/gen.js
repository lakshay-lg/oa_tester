export function random(rng, { n, nMin, lo = -1000000000, hi = 1000000000, x, xLo, xHi }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const a = rng.ints(len, lo, hi);
  const target = x ?? rng.int(xLo ?? lo, xHi ?? hi);
  return `${len} ${target}\n${a.join(' ')}\n`;
}

// x is the sum of a short random subarray (kept within ±10⁹), so there is at least one match.
export function picked(rng, { n, nMin, lo = -1000000000, hi = 1000000000, maxLen = 20 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const a = rng.ints(len, lo, hi);
  let x = a[0];
  for (let tries = 0; tries < 20; tries++) {
    const i = rng.int(0, len - 1), j = Math.min(len - 1, i + rng.int(0, maxLen - 1));
    let s = 0;
    for (let k = i; k <= j; k++) s += a[k];
    if (Math.abs(s) <= 1000000000) { x = s; break; }
  }
  return `${len} ${x}\n${a.join(' ')}\n`;
}
