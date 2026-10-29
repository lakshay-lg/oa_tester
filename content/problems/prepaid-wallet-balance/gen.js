const pad = (x) => String(x).padStart(2, '0');

// Random 2024 log: each month gets a few purchases and top-ups; some months sit right at the 3 / 100 bounds.
export function random(rng, { rows, maxAmount = 120 }) {
  const out = [];
  for (let k = 0; k < rows; k++) {
    const month = rng.int(1, 12), day = rng.int(1, 28);
    const amount = rng.bool(0.7) ? -rng.int(1, maxAmount) : rng.int(1, maxAmount * 3);
    out.push([amount, `2024-${pad(month)}-${pad(day)}`]);
  }
  return { wallet_log: out };
}

// Every month has exactly three purchases; their totals straddle 100.
export function boundary(rng, { spread = 3 }) {
  const out = [];
  for (let m = 1; m <= 12; m++) {
    const total = 100 + rng.int(-spread, spread);
    const a = rng.int(1, total - 2), b = rng.int(1, total - a - 1);
    for (const x of [a, b, total - a - b]) out.push([-x, `2024-${pad(m)}-${pad(rng.int(1, 28))}`]);
  }
  return { wallet_log: rng.shuffle(out) };
}
