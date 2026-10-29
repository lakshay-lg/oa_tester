// Any optimal allocation is accepted. The checker computes the minimum number of rooms itself
// (the most customers present on one day), then checks that no room is double-booked.
export function check({ input, output }) {
  const t = input.trim().split(/\s+/).map(Number);
  const n = t[0];
  const a = new Array(n), b = new Array(n);
  for (let i = 0; i < n; i++) { a[i] = t[1 + 2 * i]; b[i] = t[2 + 2 * i]; }
  // Days are inclusive: on a day when one customer leaves and another arrives, both need a room.
  const ev = [];
  for (let i = 0; i < n; i++) { ev.push([a[i], 0]); ev.push([b[i], 1]); }
  ev.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  let cur = 0, best = 0;
  for (const [, kind] of ev) { if (kind === 0) best = Math.max(best, ++cur); else cur--; }
  const out = output.trim().split(/\s+/).filter(Boolean);
  if (out.length !== n + 1) return { ok: false, message: `expected ${n + 1} numbers (k, then a room for each customer), got ${out.length}` };
  const k = Number(out[0]);
  if (k !== best) return { ok: false, message: `k = ${out[0]}, but the minimum number of rooms is ${best}` };
  const byRoom = new Map();
  for (let i = 0; i < n; i++) {
    const r = Number(out[i + 1]);
    if (!Number.isInteger(r) || r < 1 || r > k) return { ok: false, message: `customer ${i + 1}: room ${out[i + 1]} is not between 1 and ${k}` };
    if (!byRoom.has(r)) byRoom.set(r, []);
    byRoom.get(r).push(i);
  }
  for (const [r, list] of byRoom) {
    list.sort((p, q) => a[p] - a[q]);
    for (let j = 1; j < list.length; j++) {
      const p = list[j - 1], q = list[j];
      if (b[p] >= a[q]) return { ok: false, message: `room ${r} holds customers ${p + 1} (days ${a[p]}–${b[p]}) and ${q + 1} (days ${a[q]}–${b[q]}) at the same time` };
    }
  }
  return true;
}
