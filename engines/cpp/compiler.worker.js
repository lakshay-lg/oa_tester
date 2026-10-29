// Compiles C++ to a wasm32-wasi module with clang 8 and lld, entirely in this worker.
// Messages in:  {type: 'init'} | {type: 'compile', id, source, memoryMB}
// Messages out: {type: 'progress', ...} | {type: 'ready', ms} | {type: 'compiled', id, ok, wasm?, diagnostics, ms}
import Lib from '../../vendor/clang/shared.mjs';
import { fetchAsset, cacheGet, cachePut, ENGINE_VERSION } from '../assets.js';
import { STDCXX_HEADER, HEADER_VERSION } from './stdcxx.js';

const { App, MemFS, Tar } = Lib;
export const STACK_BYTES = 16 * 1024 * 1024;
const PCH_KEY = `stdcxx-clang8-e${ENGINE_VERSION}-h${HEADER_VERSION}.pch`;
const COMMON = [
  '-disable-free', '-isysroot', '/',
  '-internal-isystem', '/include/c++/v1', '-internal-isystem', '/include', '-internal-isystem', '/lib/clang/8.0.1/include',
  '-ferror-limit', '25', '-fmessage-length', '0', '-std=c++17', '-O2',
];

let state = null;
let log = '';

const post = (m, transfer) => self.postMessage(m, transfer || []);

async function runTool(module, name, args) {
  log = '';
  const app = new App(module, state.memfs, name, ...args);
  try {
    await app.run();
    return { ok: true, log };
  } catch (e) {
    return { ok: false, log, error: String(e && e.message || e) };
  }
}

// App.run appends "Error: process exited with code N." in red; drop that and any ANSI codes.
const clean = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter((l) => !/^Error: process exited with code \d+\.?$/.test(l.trim())).join('\n').trim();

async function init() {
  const t0 = performance.now();
  const sizes = { 'clang/clang.wasm.gz': 10519136, 'clang/lld.wasm.gz': 6705467, 'clang/sysroot.tar.gz': 1812655, 'clang/memfs.wasm': 345442 };
  const loaded = {};
  const progress = (p) => {
    loaded[p.path] = p.loaded;
    const done = Object.values(loaded).reduce((a, b) => a + b, 0);
    const total = Object.values(sizes).reduce((a, b) => a + b, 0);
    post({ type: 'progress', stage: 'download', loaded: done, total, cached: p.cached });
  };
  const [clangBytes, lldBytes, sysroot, memfsBytes] = await Promise.all([
    fetchAsset('clang/clang.wasm.gz', progress), fetchAsset('clang/lld.wasm.gz', progress),
    fetchAsset('clang/sysroot.tar.gz', progress), fetchAsset('clang/memfs.wasm', progress),
  ]);
  post({ type: 'progress', stage: 'compile-engine' });
  const [clang, lld] = await Promise.all([WebAssembly.compile(clangBytes), WebAssembly.compile(lldBytes)]);
  const memfs = new MemFS({ compileStreaming: async () => WebAssembly.compile(memfsBytes), hostWrite: (s) => { log += s; }, memfsFilename: 'memfs' });
  await memfs.ready;
  new Tar(sysroot.buffer).untar(memfs);
  memfs.addDirectory('include/bits');
  memfs.addFile('include/bits/stdc++.h', STDCXX_HEADER);
  state = { clang, lld, memfs, pch: false };

  let pch = await cacheGet(PCH_KEY);
  if (pch) { memfs.addFile('stdcxx.pch', pch); state.pch = true; }
  else {
    post({ type: 'progress', stage: 'precompile-header' });
    const r = await runTool(clang, 'clang', ['-cc1', '-emit-pch', ...COMMON, '-o', 'stdcxx.pch', '-x', 'c++-header', 'include/bits/stdc++.h']);
    if (r.ok) {
      pch = memfs.getFileContents('stdcxx.pch').slice();
      state.pch = true;
      cachePut(PCH_KEY, pch);
    }
  }
  post({ type: 'ready', ms: Math.round(performance.now() - t0), pch: state.pch });
}

async function compile({ id, source, memoryMB = 256 }) {
  const t0 = performance.now();
  state.memfs.addFile('main.cc', source);
  const base = ['-cc1', '-emit-obj', ...COMMON];
  const tail = ['-o', 'main.o', '-x', 'c++', 'main.cc'];
  let r = await runTool(state.clang, 'clang', state.pch ? [...base, '-include-pch', 'stdcxx.pch', ...tail] : [...base, ...tail]);
  if (!r.ok && state.pch) {
    // Pre-including every header can clash with user names; the plain compile is the source of truth.
    r = await runTool(state.clang, 'clang', [...base, ...tail]);
  }
  const compileMs = Math.round(performance.now() - t0);
  if (!r.ok) return post({ type: 'compiled', id, ok: false, stage: 'compile', diagnostics: clean(r.log), ms: compileMs });

  const pages = Math.ceil((memoryMB * 1024 * 1024 + STACK_BYTES) / 65536);
  const link = await runTool(state.lld, 'wasm-ld', [
    '--no-threads', '--stack-first', '-z', `stack-size=${STACK_BYTES}`, `--max-memory=${pages * 65536}`,
    '-Llib/wasm32-wasi', 'lib/wasm32-wasi/crt1.o', 'main.o', '-lc', '-lc++', '-lc++abi',
    'lib/clang/8.0.1/lib/wasi/libclang_rt.builtins-wasm32.a', '-o', 'main.wasm',
  ]);
  const ms = Math.round(performance.now() - t0);
  if (!link.ok) return post({ type: 'compiled', id, ok: false, stage: 'link', diagnostics: clean(link.log), ms });
  const wasm = state.memfs.getFileContents('main.wasm').slice();
  post({ type: 'compiled', id, ok: true, wasm, warnings: clean(r.log), ms, maxMemoryBytes: pages * 65536, stackBytes: STACK_BYTES }, [wasm.buffer]);
}

let queue = Promise.resolve();
self.onmessage = (e) => {
  const msg = e.data;
  queue = queue.then(async () => {
    try {
      if (msg.type === 'init') { if (!state) await init(); else post({ type: 'ready', ms: 0, pch: state.pch }); }
      else if (msg.type === 'compile') await compile(msg);
    } catch (err) {
      post({ type: msg.type === 'compile' ? 'compiled' : 'error', id: msg.id, ok: false, stage: 'internal', diagnostics: String(err && err.stack || err) });
    }
  });
};
