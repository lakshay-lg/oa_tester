// Time and memory limits. A problem states limits the way the original judge did (C++ on Linux);
// the browser adjusts them for the engine and the device so verdicts match what that judge would give.

// Measured: wasm32 C++ (clang 8, -O2) runs about 1.3-1.7x slower than native g++ -O2.
export const WASM_CPP_FACTOR = 1.5;
// Measured: Pyodide (CPython 3.14 on wasm) runs about 2x slower than native CPython.
export const PYODIDE_FACTOR = 2;
// HackerRank-style platforms give Python 5x the C++ time limit.
export const DEFAULT_PYTHON_FACTOR = 5;
export const DEFAULT_TIME_MS = 2000;
export const DEFAULT_MEMORY_MB = 256;

/** Per-test limits for one language. `device` >= 1 stretches limits on slower machines. */
export function limitsFor(problem, lang, device = 1) {
  const l = problem.limits || {};
  const base = l.timeMs ?? DEFAULT_TIME_MS;
  const memoryMB = l.memoryMB ?? DEFAULT_MEMORY_MB;
  let engine = 1, language = 1;
  if (lang === 'cpp') engine = WASM_CPP_FACTOR;
  else if (lang === 'python') { engine = PYODIDE_FACTOR; language = l.pythonFactor ?? DEFAULT_PYTHON_FACTOR; }
  else if (lang === 'sql') { engine = 1; language = l.sqlFactor ?? 1; }
  const timeMs = Math.round(base * language * engine * device);
  return { timeMs, memoryMB, nominalMs: Math.round(base * language), engine, device };
}

/** Plain-language description of how a limit was derived, for the UI. */
export function describeLimit(problem, lang, device = 1) {
  const x = limitsFor(problem, lang, device);
  const parts = [`${(x.nominalMs / 1000).toFixed(x.nominalMs % 1000 ? 1 : 0)} s on the original judge`];
  if (x.engine !== 1) parts.push(`×${x.engine} for running in the browser`);
  if (device > 1.01) parts.push(`×${device.toFixed(2)} for this device`);
  return { ...x, text: parts.join(', ') };
}
