// Runs a compiled wasm32-wasi program once per test, each in a fresh instance (fresh memory, like a
// new process). The main thread watches the clock and terminates this worker on a time limit.
// In:  {type: 'run', jobId, module, tests: [{stdin}], stackBytes, maxMemoryBytes, outputLimit}
// Out: {type: 'start', jobId, index} | {type: 'result', jobId, index, result} | {type: 'done', jobId}
import { createWasi, ProcExit, OutputLimit } from '../wasi.js';

const enc = new TextEncoder();
const dec = new TextDecoder();
const ERR_CAP = 1 << 20; // stderr kept for display; stdout is kept whole (bounded by the output limit) because it is judged

// Deepest stack write: the stack occupies [0, stackBytes) and grows down; fresh memory is zero.
function stackUsed(buffer, stackBytes) {
  const words = new Uint32Array(buffer, 0, stackBytes >>> 2);
  let i = 256; // skip the first KB (null-pointer page)
  while (i < words.length && words[i] === 0) i++;
  return stackBytes - i * 4;
}

async function runOne(module, test, { stackBytes, maxMemoryBytes, outputLimit }) {
  const out = [], err = [], fd3 = [];
  let outLen = 0, errLen = 0;
  const wasi = createWasi({
    stdin: enc.encode(test.stdin),
    outputLimit,
    onWrite: (fd, bytes) => {
      if (fd === 3) fd3.push(bytes);
      else if (fd === 1) { out.push(bytes); outLen += bytes.length; }
      else { if (errLen < ERR_CAP) err.push(bytes); errLen += bytes.length; }
    },
  });
  const inst = await WebAssembly.instantiate(module, wasi.imports);
  wasi.setMemory(inst.exports.memory);
  let status = 'ok', exitCode = 0, detail = null;
  const t0 = performance.now();
  try {
    if (typeof WebAssembly.promising === 'function') await WebAssembly.promising(inst.exports._start)();
    else inst.exports._start();
  } catch (e) {
    if (e instanceof ProcExit) { exitCode = e.code; if (exitCode !== 0) status = 'exit'; }
    else if (e instanceof OutputLimit) status = 'output-limit';
    else if (e instanceof RangeError && /call stack/i.test(e.message)) status = 'stack';
    else if (e instanceof WebAssembly.RuntimeError) { status = 'trap'; detail = e.message; }
    else { status = 'crash'; detail = String(e && e.message || e); }
  }
  const wallMs = performance.now() - t0;
  const total = inst.exports.memory.buffer.byteLength;
  if (status === 'trap' && total + 2 * 1048576 >= maxMemoryBytes) status = 'memory';
  const joined = (chunks) => { const n = chunks.reduce((a, c) => a + c.length, 0); const b = new Uint8Array(n); let o = 0; for (const c of chunks) { b.set(c, o); o += c.length; } return dec.decode(b); };
  return {
    status, exitCode, detail, wallMs,
    memBytes: Math.max(0, total - stackBytes) + stackUsed(inst.exports.memory.buffer, stackBytes),
    stdout: joined(out), stderr: joined(err), stderrTruncated: errLen > ERR_CAP, fd3: joined(fd3),
  };
}

self.onmessage = async (e) => {
  const msg = e.data;
  if (msg.type === 'init') { self.postMessage({ type: 'ready', ms: 0 }); return; }
  if (msg.type !== 'run') return;
  const opts = { stackBytes: msg.stackBytes, maxMemoryBytes: msg.maxMemoryBytes, outputLimit: msg.outputLimit ?? 64 * 1048576 };
  for (let i = 0; i < msg.tests.length; i++) {
    self.postMessage({ type: 'start', jobId: msg.jobId, index: i });
    let result;
    try { result = await runOne(msg.module, msg.tests[i], opts); } catch (err) { result = { status: 'crash', detail: String(err && err.message || err), wallMs: 0, memBytes: 0, stdout: '', stderr: '', fd3: '' }; }
    self.postMessage({ type: 'result', jobId: msg.jobId, index: i, result });
  }
  self.postMessage({ type: 'done', jobId: msg.jobId });
};
