// Device speed calibration. Limits are stretched (never tightened) on machines slower than the
// reference machine, so a correct solution does not TLE just because the laptop is old.

// Time of the loop below on the reference machine (Chromium 153, Xeon 2.1 GHz: median 57.4 ms over 12
// runs), the machine the WebAssembly factors in judge/limits.js were measured on.
const BASELINE_MS = 58;
const KEY = 'arena:device';

function loop() {
  const t0 = performance.now();
  let x = 1, y = 7;
  for (let i = 0; i < 40000000; i++) { x = (Math.imul(x, 1103515245) + 12345) | 0; y ^= x >>> 7; }
  const ms = performance.now() - t0;
  if (y === 42) console.log(''); // keep the loop observable
  return ms;
}

export function calibrate() {
  loop(); // warm up the JIT
  const ms = Math.min(loop(), loop());
  const factor = Math.min(3, Math.max(1, ms / BASELINE_MS));
  const v = { ms: +ms.toFixed(1), factor: +factor.toFixed(2), at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ }
  return v;
}

export function deviceInfo() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && Date.now() - v.at < 7 * 864e5) return v;
  } catch { /* ignore */ }
  return calibrate();
}

export const deviceFactor = () => deviceInfo().factor;
