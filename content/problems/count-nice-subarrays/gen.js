const fmt = (k, nums) => `${k}\n${nums.join(' ')}\n`;

// oddRate controls how many values are odd; k is drawn up to the number of odd values (plus a miss).
export function random(rng, { n, nMin, maxV = 100000, oddRate = 0.5, kMax }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const nums = rng.array(len, () => {
    const v = rng.int(1, maxV >> 1) * 2;
    return rng.bool(oddRate) ? Math.max(1, v - 1) : Math.min(maxV, v);
  });
  const odds = nums.filter((v) => v % 2).length;
  const k = Math.min(len, rng.int(1, Math.max(1, Math.min(kMax ?? odds + 1, odds + 1))));
  return fmt(k, nums);
}

// A single odd value in a sea of evens: the answer is about (n/2)².
export function lonelyOdd(rng, { n }) {
  const nums = rng.array(n, () => rng.int(1, 50000) * 2);
  nums[n >> 1] = 7;
  return fmt(1, nums);
}

export function allOdd(rng, { n, k }) {
  return fmt(k, rng.array(n, () => rng.int(0, 49999) * 2 + 1));
}
