export function random(rng, { n, nMin = 1 }) {
  return `${rng.int(nMin, n)} ${rng.int(nMin, n)}\n`;
}

// An n × m rectangle (m defaults to n − 1).
export function fixed(rng, { n, m }) {
  return `${n} ${m ?? Math.max(1, n - 1)}\n`;
}
