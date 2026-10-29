// Main-thread handles on the engine workers. Each job carries a time budget that starts when the
// worker reports it has begun the job; past the budget the worker is terminated (that is the only way
// to stop an infinite loop in wasm) and respawned on the next job.

class Host {
  constructor(path, type = 'module') {
    this.url = new URL(path, import.meta.url);
    this.type = type;
    this.worker = null;
    this.ready = null;
    this.listeners = new Set();
    this.seq = 0;
    this.info = null;
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  spawn() {
    this.worker = new Worker(this.url, { type: this.type, name: this.url.pathname.split('/').slice(-2).join('/') });
    this.worker.onmessage = (e) => { for (const l of [...this.listeners]) l(e.data); };
    this.worker.onerror = (e) => { e.preventDefault?.(); for (const l of [...this.listeners]) l({ type: 'worker-error', message: e.message || 'worker crashed' }); };
  }

  /** Starts the worker (once) and resolves when it reports ready. */
  init(onProgress) {
    if (onProgress) this.onProgress = onProgress;
    onProgress = this.onProgress;
    if (this.ready) return this.ready;
    this.spawn();
    this.ready = new Promise((resolve, reject) => {
      const off = this.on((m) => {
        if (m.type === 'progress') onProgress?.(m);
        else if (m.type === 'ready') { off(); this.info = m; resolve(m); }
        else if (m.type === 'error' || m.type === 'worker-error') { off(); this.kill(); reject(new Error(m.message || m.diagnostics || 'engine failed to start')); }
      });
    });
    this.worker.postMessage({ type: 'init' });
    return this.ready;
  }

  get started() { return !!this.ready; }

  kill() {
    if (this.worker) this.worker.terminate();
    this.worker = null;
    this.ready = null;
  }

  /**
   * Sends one job. Resolves with the worker's result message, {timedOut: true} when the budget runs
   * out, or {crashed: true, message} if the worker dies.
   */
  async job(payload, budgetMs, transfer = []) {
    await this.init();
    const jobId = ++this.seq;
    return new Promise((resolve) => {
      let timer = null;
      const finish = (v) => { clearTimeout(timer); off(); resolve(v); };
      const off = this.on((m) => {
        if (m.type === 'worker-error') { this.kill(); finish({ crashed: true, message: m.message }); return; }
        if ((m.jobId ?? m.id) !== jobId) return;
        if (m.type === 'start' && budgetMs != null && timer === null) {
          timer = setTimeout(() => { this.kill(); finish({ timedOut: true }); }, budgetMs);
        } else if (m.type === 'result' || m.type === 'compiled') {
          if (m.fatal) this.kill();
          finish(m);
        }
      });
      this.worker.postMessage({ ...payload, jobId, id: jobId }, transfer);
    });
  }
}

export const hosts = {
  compiler: new Host('./cpp/compiler.worker.js'),
  runner: new Host('./cpp/runner.worker.js'),
  python: new Host('./python/worker.js'),
  sql: new Host('./sql/worker.js', 'classic'),
};

let genWorker = null;
let genSeq = 0;
/** Expands and encodes tests in a worker. */
export function generateTests(params) {
  if (!genWorker) genWorker = new Worker(new URL('./gen.worker.js', import.meta.url), { type: 'module', name: 'gen' });
  const id = ++genSeq;
  return new Promise((resolve, reject) => {
    const onMsg = (e) => {
      if (e.data.id !== id) return;
      genWorker.removeEventListener('message', onMsg);
      if (e.data.ok) resolve(e.data.tests);
      else reject(new Error(e.data.error));
    };
    genWorker.addEventListener('message', onMsg);
    genWorker.postMessage({ ...params, id });
  });
}

export function engineStatus() {
  return Object.fromEntries(Object.entries(hosts).map(([k, h]) => [k, h.started ? (h.info ? 'ready' : 'starting') : 'idle']));
}
