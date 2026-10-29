// Values drawn from [1, maxV]: a small maxV forces long chains of forced-equal values.
export function random(rng, { n, nMin, maxV }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return { data: rng.ints(len, 1, maxV) };
}

// Palindrome with a few positions disturbed.
export function nearPalindrome(rng, { n, maxV, changes }) {
  const half = rng.ints(Math.ceil(n / 2), 1, maxV);
  const data = half.concat(half.slice(0, Math.floor(n / 2)).reverse());
  for (let k = 0; k < changes; k++) data[rng.int(0, n - 1)] = rng.int(1, maxV);
  return { data };
}

// One huge component: mirror pairs (v, v+1) chain every value together.
export function chain(rng, { n }) {
  const half = Math.floor(n / 2);
  const data = new Array(n);
  for (let i = 0; i < half; i++) { data[i] = 2 * i + 1; data[n - 1 - i] = 2 * i + 2; }
  if (n % 2) data[half] = 1;
  return { data };
}
