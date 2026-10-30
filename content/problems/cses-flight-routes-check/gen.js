const KEY = 1048576;

// Clusters of at most `cluster` cities around hub city 1. Each cluster is a random cycle plus random flights
// inside it, with a flight from the hub into it and one back, so the whole map is strongly connected while no
// route without repeats is longer than about two clusters. cut = 1 removes the way back from one cluster;
// lonely = 1 leaves one city without flights.
export function hub(rng, { n, nMin, m, cluster = 2000, cut = 0, lonely = 0 }) {
  const len = nMin ? rng.int(nMin, n) : n;
  const others = rng.perm(len - 1 - (lonely ? 1 : 0), 2);
  const clusters = [];
  for (let i = 0; i < others.length;) {
    const size = Math.min(others.length - i, rng.int(1, cluster));
    clusters.push(others.slice(i, i + size));
    i += size;
  }
  const edges = [], seen = new Set();
  const add = (a, b) => {
    if (a === b || seen.has(a * KEY + b)) return;
    seen.add(a * KEY + b);
    edges.push([a, b]);
  };
  const cutAt = cut && clusters.length ? rng.int(0, clusters.length - 1) : -1;
  clusters.forEach((c, k) => {
    for (let i = 0; i + 1 < c.length; i++) add(c[i], c[i + 1]);
    if (c.length > 1) add(c[c.length - 1], c[0]);
    add(1, c[rng.int(0, c.length - 1)]);
    if (k !== cutAt) add(c[rng.int(0, c.length - 1)], 1);
  });
  const target = Math.max(edges.length, m ?? len);
  for (let tries = 0; edges.length < target && tries < 50 * target && clusters.length; tries++) {
    const c = clusters[rng.int(0, clusters.length - 1)];
    add(c[rng.int(0, c.length - 1)], c[rng.int(0, c.length - 1)]);
  }
  if (!edges.length) add(1, len);
  rng.shuffle(edges);
  return `${len} ${edges.length}\n${edges.map((e) => e.join(' ')).join('\n')}\n`;
}
