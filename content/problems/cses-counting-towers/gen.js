export function random(rng, { t, tMin, n, nMin = 1 }) {
  const count = tMin ? rng.int(tMin, t) : t;
  return `${count}\n${rng.array(count, () => rng.int(nMin, n)).join('\n')}\n`;
}

// t copies of the same height.
export function fixed(rng, { t = 1, n }) {
  return `${t}\n${Array(t).fill(n).join('\n')}\n`;
}
