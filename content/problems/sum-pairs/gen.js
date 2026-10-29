const LIM = 1000000000;
const clamp = (x) => Math.max(-LIM, Math.min(LIM, x));

// Random array; limits drawn so a good share of pair sums falls inside them.
export function random(rng, { n, nMin, maxAbs, limitAbs = 2 * maxAbs }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const arr = rng.ints(len, -maxAbs, maxAbs);
  let a = clamp(rng.int(-limitAbs, limitAbs));
  let b = clamp(rng.int(-limitAbs, limitAbs));
  if (a > b) [a, b] = [b, a];
  return { arr, lowerLimit: a, upperLimit: b };
}

// Every element equal: all n² ordered pairs land in range, so the answer needs 64 bits.
export function constant(rng, { n, value, lowerLimit, upperLimit }) {
  return { arr: new Array(n).fill(value), lowerLimit, upperLimit };
}

// Values at ±10⁹ with limits near the edges: 32-bit arithmetic on lowerLimit − v overflows.
export function extremes(rng, { n }) {
  const arr = rng.array(n, () => rng.pick([-LIM, LIM, -LIM + 1, LIM - 1, 0, rng.int(-LIM, LIM)]));
  const lowerLimit = rng.pick([-LIM, -1, 0]);
  const upperLimit = rng.pick([lowerLimit, 1, LIM]);
  return { arr, lowerLimit, upperLimit: Math.max(lowerLimit, upperLimit) };
}
