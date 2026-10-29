export function random(rng, { n, nMin, maxPod, maxCost, minPod = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return { pods: rng.ints(len, minPod, maxPod), cost: rng.ints(len, 1, maxCost) };
}

// Everyone starts on the same value: the cheapest climbs n - 1 steps.
export function pileUp(rng, { n, value, maxCost }) {
  return { pods: new Array(n).fill(value), cost: rng.ints(n, 1, maxCost) };
}

// Values packed into a narrow band: pushed-up items keep colliding with later starters.
export function band(rng, { n, width, maxCost }) {
  return { pods: rng.ints(n, 0, width), cost: rng.ints(n, 1, maxCost) };
}
