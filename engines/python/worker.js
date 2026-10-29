// Python judge worker: Pyodide plus judge/py/runner.py. The main thread terminates and respawns
// this worker when a test runs past its time limit.
// In:  {type: 'init'} | {type: 'run', jobId, mode, src, spec, test: {stdin}, measureMemory}
// Out: {type: 'progress'} | {type: 'ready', ms} | {type: 'result', jobId, raw}
import { loadPyodide } from '../../vendor/pyodide/pyodide.mjs';
import { fetchAsset, VENDOR } from '../assets.js';

let py = null;
let runner = null;
let rawOut = '';

async function init() {
  const t0 = performance.now();
  const sizes = { 'pyodide/pyodide.asm.wasm': 9598218, 'pyodide/python_stdlib.zip': 2545637 };
  const loaded = {};
  // Prefetch the two big files with progress; loadPyodide then hits the warm HTTP cache.
  await Promise.all(Object.keys(sizes).map((p) => fetchAsset(p, (ev) => {
    loaded[p] = ev.loaded;
    self.postMessage({ type: 'progress', stage: 'download', loaded: Object.values(loaded).reduce((a, b) => a + b, 0), total: Object.values(sizes).reduce((a, b) => a + b, 0), cached: ev.cached });
  })));
  self.postMessage({ type: 'progress', stage: 'start-python' });
  py = await loadPyodide({
    indexURL: new URL('pyodide/', VENDOR).href,
    stdout: (s) => { rawOut += s + '\n'; },
    stderr: () => {},
  });
  const src = await (await fetch(new URL('../../judge/py/runner.py', import.meta.url))).text();
  py.FS.writeFile('/home/pyodide/arena_runner.py', src);
  runner = py.pyimport('arena_runner');
  self.postMessage({ type: 'ready', ms: Math.round(performance.now() - t0), version: py.runPython('import sys; sys.version.split()[0]') });
}

function run(msg) {
  const { mode, src, spec, test, measureMemory } = msg;
  rawOut = '';
  let raw;
  if (mode === 'stdio') {
    let given = false;
    py.setStdin({ stdin: () => { if (given) return undefined; given = true; return test.stdin; } });
    raw = runner.run_stdio(src, test.stdin, !!measureMemory);
    if (rawOut) {
      // Output written straight to fd 1 (os.write) bypasses sys.stdout; append it.
      const v = JSON.parse(raw);
      v.stdout += rawOut;
      raw = JSON.stringify(v);
    }
  } else if (mode === 'design') raw = runner.run_design(src, JSON.stringify(spec), test.stdin, !!measureMemory);
  else raw = runner.run_function(src, JSON.stringify(spec), test.stdin, !!measureMemory);
  return raw;
}

self.onmessage = async (e) => {
  const msg = e.data;
  try {
    if (msg.type === 'init') { if (!py) await init(); else self.postMessage({ type: 'ready', ms: 0 }); }
    else if (msg.type === 'run') {
      self.postMessage({ type: 'start', jobId: msg.jobId });
      const t0 = performance.now();
      const raw = run(msg);
      self.postMessage({ type: 'result', jobId: msg.jobId, raw, wallMs: performance.now() - t0 });
    }
  } catch (err) {
    const text = String(err && err.message || err);
    const stack = /Maximum call stack|RangeError/.test(text);
    self.postMessage({ type: msg.type === 'run' ? 'result' : 'error', jobId: msg.jobId, raw: JSON.stringify({ status: stack ? 'stack' : 'crash', error: text.slice(0, 4000) }), fatal: true });
  }
};
