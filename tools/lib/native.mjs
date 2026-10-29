// Runs reference solutions natively (system g++, python3) for the build and check commands.
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir, cpus } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from '../../judge/json.js';

const RUNNER_CLI = fileURLToPath(new URL('../../judge/py/cli.py', import.meta.url));
const SQL_RUNNER = fileURLToPath(new URL('./sqlrun.py', import.meta.url));

export async function workdir(prefix = 'arena-') {
  return mkdtemp(join(tmpdir(), prefix));
}

/** Spawns a process, feeds stdin, captures stdout/stderr and (optionally) fd 3. */
export function runProcess(cmd, args, { input = '', timeoutMs = 20000, fd3 = false, cwd } = {}) {
  return new Promise((resolve) => {
    const stdio = fd3 ? ['pipe', 'pipe', 'pipe', 'pipe'] : ['pipe', 'pipe', 'pipe'];
    const t0 = process.hrtime.bigint();
    const child = spawn(cmd, args, { stdio, cwd });
    const chunks = { out: [], err: [], fd3: [] };
    child.stdout.on('data', (b) => chunks.out.push(b));
    child.stderr.on('data', (b) => chunks.err.push(b));
    if (fd3) child.stdio[3].on('data', (b) => chunks.fd3.push(b));
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeoutMs);
    child.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, signal: null, stdout: '', stderr: String(e), fd3: '', ms: 0, timedOut: false }); });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      const ms = Number(process.hrtime.bigint() - t0) / 1e6;
      resolve({
        code, signal, timedOut, ms,
        stdout: Buffer.concat(chunks.out).toString('utf8'),
        stderr: Buffer.concat(chunks.err).toString('utf8'),
        fd3: Buffer.concat(chunks.fd3).toString('utf8'),
      });
    });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

export async function mapPool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

const POOL = Math.max(1, Math.min(4, cpus().length));

export async function compileCpp(source, name = 'prog') {
  const dir = await workdir('arena-cpp-');
  const src = join(dir, `${name}.cpp`);
  const bin = join(dir, name);
  await writeFile(src, source);
  const r = await runProcess('g++', ['-std=c++17', '-O2', '-pipe', '-o', bin, src], { timeoutMs: 120000 });
  return { ok: r.code === 0, binary: bin, stderr: r.stderr, dir };
}

/** Function/design mode: harness writes {"ns","result"} to fd 3. */
export async function runCppHarness(binary, inputs, { timeoutMs = 20000 } = {}) {
  return mapPool(inputs, POOL, async (text) => {
    const r = await runProcess(binary, [], { input: text, timeoutMs, fd3: true });
    if (r.timedOut) return { status: 'timeout', ms: r.ms, stderr: r.stderr };
    if (r.code !== 0 || !r.fd3.trim()) return { status: 'error', ms: r.ms, stderr: r.stderr || `exit code ${r.code}${r.signal ? ' (' + r.signal + ')' : ''}` };
    const line = r.fd3.trim();
    const m = /^\{"ns":(-?\d+),"result":([\s\S]*)\}$/.exec(line);
    if (!m) return { status: 'error', ms: r.ms, stderr: 'malformed harness output: ' + line.slice(0, 200) };
    return { status: 'ok', ns: Number(m[1]), resultText: m[2], stdout: r.stdout, ms: r.ms };
  });
}

export async function runStdio(cmd, args, inputs, { timeoutMs = 20000 } = {}) {
  return mapPool(inputs, POOL, async (text) => {
    const r = await runProcess(cmd, args, { input: text, timeoutMs });
    if (r.timedOut) return { status: 'timeout', ms: r.ms };
    if (r.code !== 0) return { status: 'error', ms: r.ms, stderr: r.stderr || `exit code ${r.code}` };
    return { status: 'ok', stdout: r.stdout, ms: r.ms, stderr: r.stderr };
  });
}

/** Python function/design mode through judge/py/cli.py (one process, many inputs). */
export async function runPyHarness(srcPath, mode, spec, inputs, { timeoutMs = 300000 } = {}) {
  const job = JSON.stringify({ mode, src: srcPath, spec, inputs });
  const r = await runProcess('python3', [RUNNER_CLI], { input: job, timeoutMs });
  if (r.timedOut) throw new Error(`python reference timed out after ${timeoutMs / 1000}s`);
  const lines = r.stdout.split('\n').filter(Boolean);
  if (lines.length !== inputs.length) throw new Error(`python runner produced ${lines.length} results for ${inputs.length} inputs\n${r.stderr.slice(-2000)}`);
  return lines.map((l) => {
    // Lossless parse keeps big integers exact; re-serialise the result as canonical JSON text.
    const v = parse(l);
    return { status: v.status, ns: Number(v.ns || 0), resultText: v.status === 'ok' ? stringify(v.result) : null, error: v.error, stdout: v.stdout };
  });
}

/** SQLite through Python's sqlite3 module. */
export async function runSql(job, { timeoutMs = 60000 } = {}) {
  const r = await runProcess('python3', [SQL_RUNNER], { input: JSON.stringify(job), timeoutMs });
  if (r.code !== 0) throw new Error('sqlite runner failed: ' + r.stderr.slice(-2000));
  return JSON.parse(r.stdout);
}
