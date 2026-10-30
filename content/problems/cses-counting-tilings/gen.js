export function random(rng, { n, nMin = 1, m, mMin = 1 }) {
  return `${rng.int(nMin, n)} ${rng.int(mMin, m)}\n`;
}

export function fixed(rng, { n, m }) {
  return `${n} ${m}\n`;
}
