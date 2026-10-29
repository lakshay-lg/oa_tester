const fmt = (a) => `${a.length}\n${a.join(' ')}\n`;

// Plants one guaranteed wave so every test has an answer, then fills the rest at random.
function withWave(rng, arr, lo, hi) {
  const n = arr.length;
  const start = rng.int(0, n - 4);
  const base = rng.int(lo, Math.max(lo, hi - 3));
  arr[start] = base; arr[start + 1] = base + 2; arr[start + 2] = base + 1; arr[start + 3] = base + 3;
  return arr;
}

export function random(rng, { n, nMin, lo, hi, equalRate = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const a = rng.array(len, () => rng.int(lo, hi));
  for (let i = 1; i < len; i++) if (rng.bool(equalRate)) a[i] = a[i - 1];
  return fmt(withWave(rng, a, lo, hi));
}

// Long smooth rises and falls: waves are long and the best one is far from obvious.
export function mountains(rng, { n, amp }) {
  const a = [];
  let v = 0, dir = 1;
  for (let i = 0; i < n; i++) {
    if (rng.bool(0.02)) dir = -dir;
    v += dir * rng.int(1, amp);
    a.push(Math.max(-1000000000, Math.min(1000000000, v)));
  }
  return fmt(withWave(rng, a, -1000000000, 1000000000));
}

export function allNegative(rng, { n }) {
  return fmt(withWave(rng, rng.array(n, () => rng.int(-1000000000, -900000000)), -1000000000, -900000000));
}
