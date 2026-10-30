// A DAG on a random order that starts at 1 and ends at n, with a tunnel between consecutive rooms of the order
// (so n is reachable) and random forward tunnels up to m. Scores are in [lo, hi].
//   back  = k: k random backward tunnels (random cycles of any sign)
//   loop  = 1: one positive cycle on the way from 1 to n (score unbounded)
//   trap  = 1: a positive cycle reachable from 1 that cannot reach n (score still finite)
export function random(rng, { n, nMin, m, lo = -1000000000, hi = 1000000000, back = 0, loop = 0, trap = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const special = trap ? [len - 1, len - 2] : [];
  const order = [1, ...rng.perm(len - 2 - special.length, 2), len];
  const edges = [];
  for (let i = 0; i + 1 < order.length; i++) edges.push([order[i], order[i + 1], rng.int(lo, hi)]);
  const target = Math.max(m ?? len, edges.length) - back - (loop ? 1 : 0) - (trap ? 3 : 0);
  while (edges.length < target) {
    const i = rng.int(0, order.length - 2), j = rng.int(i + 1, order.length - 1);
    edges.push([order[i], order[j], rng.int(lo, hi)]);
  }
  for (let k = 0; k < back; k++) {
    const i = rng.int(1, order.length - 1), j = rng.int(0, i - 1);
    edges.push([order[i], order[j], rng.int(lo, hi)]);
  }
  if (loop) {
    // The chain tunnel order[i] → order[i + 1] has score w; add order[i + 1] → order[i] so the pair is positive.
    const i = rng.int(0, order.length - 2);
    if (edges[i][2] < 1 - hi) edges[i][2] = 0;
    edges.push([order[i + 1], order[i], rng.int(Math.max(lo, 1 - edges[i][2]), hi)]);
  }
  if (trap) {
    const [t1, t2] = special;
    edges.push([order[rng.int(0, order.length - 2)], t1, rng.int(lo, hi)]);
    const w = rng.int(1, hi);
    edges.push([t1, t2, w], [t2, t1, rng.int(1 - w, hi)]);
  }
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
