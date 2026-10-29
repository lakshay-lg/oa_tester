const fmt = (towers) => `${towers.length}\n${towers.map(([p, r]) => `${p} ${r}`).join('\n')}\n`;

export function random(rng, { n, nMin, maxR }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return fmt(rng.array(len, () => [rng.int(1, 1000), rng.int(0, Math.min(maxR, len))]));
}

// Mostly tiny ranges with a few long ones: the best start is rarely tower 0.
export function sparseLong(rng, { n, longRate, longR }) {
  return fmt(rng.array(n, () => [rng.int(1, 1000), rng.bool(longRate) ? rng.int(longR >> 1, longR) : rng.int(0, 1)]));
}

export function zeros(rng, { n }) {
  return fmt(rng.array(n, () => [rng.int(1, 1000), 0]));
}
