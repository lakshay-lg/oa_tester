const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function random(rng, { n, nMin, m, mMin, alphabet = UPPER }) {
  const a = nMin ? rng.int(nMin, n) : n;
  const b = mMin ? rng.int(mMin, m) : m;
  return `${rng.string(a, alphabet)}\n${rng.string(b, alphabet)}\n`;
}

// Two random strings of length n.
export function square(rng, { n, alphabet = UPPER }) {
  return `${rng.string(n, alphabet)}\n${rng.string(n, alphabet)}\n`;
}

// The second string is the first with k random edits, so the distance is at most k.
export function edited(rng, { n, k, alphabet = UPPER }) {
  const s = rng.string(n, alphabet);
  const t = s.split('');
  for (let e = 0; e < k; e++) {
    const op = rng.int(0, 2), i = rng.int(0, t.length - 1);
    if (op === 0 && t.length > 1) t.splice(i, 1);
    else if (op === 1) t.splice(i, 0, rng.pick(alphabet));
    else t[i] = rng.pick(alphabet);
  }
  return `${s}\n${t.join('').slice(0, 5000)}\n`;
}
