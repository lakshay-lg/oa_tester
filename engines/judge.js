// Orchestrates a run in the browser: expand tests, start the engine, compile, execute each test under
// a watchdog, compare outputs, and stream events to the UI.
import { parse, stringify } from '../judge/json.js';
import { buildCppProgram } from '../judge/harness-cpp.js';
import { signatureOf, pythonSpec } from '../judge/types.js';
import { checkValueOutput, checkTextOutput, checkSqlOutput, canonicalValueText, normaliseText, sha256 } from '../judge/checkers.js';
import { limitsFor } from '../judge/limits.js';
import { fit, compareToExpected } from '../judge/complexity.js';
import { previewOutputText } from '../judge/display.js';
import { hosts, generateTests } from './hosts.js';
import { deviceFactor } from './device.js';

export const VERDICT = {
  AC: { label: 'Accepted', tone: 'pass' },
  WA: { label: 'Wrong answer', tone: 'fail' },
  TLE: { label: 'Time limit exceeded', tone: 'fail' },
  MLE: { label: 'Memory limit exceeded', tone: 'fail' },
  RE: { label: 'Runtime error', tone: 'fail' },
  SO: { label: 'Stack limit (browser)', tone: 'warn' },
  OLE: { label: 'Output limit exceeded', tone: 'fail' },
  CE: { label: 'Compilation error', tone: 'fail' },
  IE: { label: 'Judge error', tone: 'warn' },
};

const MiB = 1048576;
const STACK_NOTE = 'Recursion went deeper than this browser allows (about 30–40k nested calls for C++, set by the browser, not by your code). Real judges usually allow 10⁵ or more, so this may pass there; to be safe, replace deep recursion with an explicit stack.';

const TRAPS = [
  [/divide by zero|division by zero/i, 'integer division by zero'],
  [/integer overflow/i, 'integer overflow in a division (INT_MIN / -1)'],
  [/out of bounds/i, 'out-of-bounds memory access (a segmentation fault on a real judge): check array indices and pointers'],
  [/unreachable/i, 'the program aborted: abort(), a failed assert, an out-of-range .at(), or a failed allocation'],
  [/null function|signature mismatch|indirect call/i, 'call through an invalid function pointer'],
];
export const trapMessage = (d) => TRAPS.find(([re]) => re.test(d || ''))?.[1] || d || 'the program crashed';

const compileCache = new Map();

async function ensureEngine(lang, emit) {
  const progress = (m) => emit({ type: 'engine', lang, ...m });
  if (lang === 'cpp') await Promise.all([hosts.compiler.init(progress), hosts.runner.init()]);
  else if (lang === 'python') await hosts.python.init(progress);
  else if (lang === 'sql') await hosts.sql.init(progress);
}

export async function warmEngine(lang, onProgress) {
  await ensureEngine(lang, onProgress || (() => {}));
}

async function compileCpp(problem, sig, code, memoryMB) {
  const { source, longRewritten } = buildCppProgram({ mode: problem.mode, sig, code, lp64: true, fastio: true });
  const key = await sha256(`${memoryMB}|${source}`);
  if (compileCache.has(key)) return { ...compileCache.get(key), cached: true };
  const r = await hosts.compiler.job({ type: 'compile', source, memoryMB }, null);
  if (r.crashed) return { ok: false, stage: 'internal', diagnostics: `The compiler stopped unexpectedly (${r.message}). Reload the page and try again.` };
  if (!r.ok) return { ok: false, stage: r.stage, diagnostics: r.diagnostics, ms: r.ms };
  const module = await WebAssembly.compile(r.wasm);
  const out = { ok: true, module, ms: r.ms, warnings: r.warnings, maxMemoryBytes: r.maxMemoryBytes, stackBytes: r.stackBytes, longRewritten };
  compileCache.set(key, out);
  if (compileCache.size > 8) compileCache.delete(compileCache.keys().next().value);
  return out;
}

const HARNESS = /^\{"ns":(-?\d+),"result":([\s\S]*)\}\s*$/;

async function runCpp(problem, compiled, test, budgetMs) {
  const r = await hosts.runner.job({ type: 'run', module: compiled.module, tests: [{ stdin: test.stdin }], stackBytes: compiled.stackBytes, maxMemoryBytes: compiled.maxMemoryBytes }, budgetMs);
  if (r.timedOut) return { verdict: 'TLE', timeMs: null, message: 'stopped: still running at the time limit' };
  if (r.crashed) return { verdict: 'RE', message: r.message };
  const res = r.result;
  const base = { wallMs: res.wallMs, memBytes: res.memBytes, stdout: res.stdout, stderr: res.stderr };
  switch (res.status) {
    case 'stack': return { ...base, verdict: 'SO', message: STACK_NOTE };
    case 'memory': return { ...base, verdict: 'MLE', message: 'memory allocation failed at the memory limit' };
    case 'output-limit': return { ...base, verdict: 'OLE', message: 'printed more than 64 MB' };
    case 'trap': return { ...base, verdict: 'RE', message: trapMessage(res.detail) };
    case 'crash': return { ...base, verdict: 'RE', message: res.detail };
    case 'exit':
      if (res.exitCode === 86) return { ...base, verdict: 'IE', message: res.stderr || 'the harness could not read this test' };
      return { ...base, verdict: 'RE', message: `the program exited with code ${res.exitCode}` };
  }
  if (problem.mode === 'stdio') return { ...base, ok: true, timeMs: res.wallMs, output: res.stdout };
  const m = HARNESS.exec(res.fd3);
  if (!m) return { ...base, verdict: 'RE', message: 'the program ended before returning a result (exit() inside the function?)' };
  return { ...base, ok: true, timeMs: Number(m[1]) / 1e6, outputJson: m[2] };
}

async function runPython(problem, code, test, budgetMs, measureMemory = false) {
  const r = await hosts.python.job({ type: 'run', mode: problem.mode, src: code, spec: problem.mode === 'stdio' ? null : pythonSpec(problem), test: { stdin: test.stdin }, measureMemory }, budgetMs);
  if (r.timedOut) return { verdict: 'TLE', timeMs: null, message: 'stopped: still running at the time limit' };
  if (r.crashed) return { verdict: 'RE', message: r.message };
  const v = parse(r.raw);
  const base = { stdout: problem.mode === 'stdio' ? '' : v.stdout, memBytes: v.peak ?? null, wallMs: r.wallMs };
  switch (v.status) {
    case 'ok':
      if (problem.mode === 'stdio') return { ...base, ok: true, timeMs: Number(v.ns) / 1e6, output: v.stdout };
      return { ...base, ok: true, timeMs: Number(v.ns) / 1e6, outputJson: stringify(v.result) };
    case 'syntax': return { ...base, verdict: 'CE', message: v.error };
    case 'memory': return { ...base, verdict: 'MLE', message: 'MemoryError: Python ran out of memory' };
    case 'stack': return { ...base, verdict: 'SO', message: 'Python ran out of native stack. Lower the recursion depth or use an explicit stack.' };
    case 'exit': return { ...base, verdict: 'RE', message: v.error, output: v.stdout };
    default: return { ...base, verdict: 'RE', message: v.error || 'the program crashed' };
  }
}

async function runSql(problem, query, test, budgetMs) {
  const r = await hosts.sql.job({ type: 'run', tables: problem.sql.tables, data: test.data, query }, budgetMs);
  if (r.timedOut) return { verdict: 'TLE', timeMs: null, message: 'the query was still running at the time limit' };
  if (r.crashed) return { verdict: 'RE', message: r.message };
  const res = r.result;
  if (res.status !== 'ok') return { verdict: 'RE', message: res.error };
  return { ok: true, timeMs: res.ms, outputJson: stringify({ columns: res.columns, rows: res.rows }) };
}

function argsObject(problem, stdin) {
  if (problem.mode === 'stdio') return stdin;
  const v = parse(stdin);
  if (problem.mode === 'design') return { ops: v[0], args: v[1] };
  return Object.fromEntries(problem.signature.params.map((p, i) => [p.name, v[i]]));
}

async function compare(problem, ctx, test, ev) {
  const { checker, retType } = ctx;
  if (problem.type === 'sql') {
    if (test.expectedText == null) return { ok: true, unchecked: true };
    return checkSqlOutput(parse(test.expectedText), parse(ev.outputJson), { ordered: !!problem.sql.ordered, checkColumnNames: !!problem.sql.checkColumnNames });
  }
  const text = problem.mode === 'stdio';
  if (checker.type === 'custom') {
    if (!ctx.custom) return { ok: false, message: 'custom checker missing' };
    const r = await ctx.custom.check({ input: argsObject(problem, test.stdin), output: text ? ev.output : parse(ev.outputJson), expected: test.expectedText == null ? null : (text ? test.expectedText : parse(test.expectedText)) });
    return r === true || r?.ok ? { ok: true } : { ok: false, message: r?.message || 'the checker rejected this output' };
  }
  if (test.expectedText == null && !test.expectedHash) return { ok: true, unchecked: true };
  if (text) {
    if (test.expectedText != null) return checkTextOutput(test.expectedText, ev.output, checker);
    const h = await sha256(normaliseText(ev.output, checker));
    return h === test.expectedHash ? { ok: true } : { ok: false, message: 'output differs from the expected output (large test: compare the beginnings below)' };
  }
  const actual = parse(ev.outputJson);
  if (test.expectedText != null) return checkValueOutput(parse(test.expectedText), actual, checker, retType);
  const h = await sha256(canonicalValueText(actual, checker, retType));
  return h === test.expectedHash ? { ok: true } : { ok: false, message: 'returned value differs from the expected value (large test: compare the beginnings below)' };
}

/**
 * @param {object} o
 * @param {object} o.problem       problem.json contents
 * @param {string} o.suiteText     tests.json text
 * @param {string} [o.genUrl]      absolute URL of gen.js
 * @param {string} [o.checkerUrl]  absolute URL of checker.js
 * @param {'cpp'|'python'|'sql'} o.lang
 * @param {string} o.code
 * @param {'run'|'submit'|'probe'} o.kind
 * @param {Array} [o.customTests]  [{id, title, stdin | data}] with no expected output
 * @param {string} [o.referenceCode] solution in the same language, used to fill expected outputs of custom tests
 */
export async function runJudge(o) {
  const { problem, lang, code, kind = 'submit', customTests = [], onEvent = () => {}, signal = null, stopOnFirstFail = true } = o;
  const emit = (e) => { try { onEvent(e); } catch (err) { console.error(err); } };
  const t0 = performance.now();
  const device = deviceFactor();
  const limits = limitsFor(problem, lang, device);
  const isSql = problem.type === 'sql';
  const sig = isSql || problem.mode === 'stdio' ? null : signatureOf(problem);
  const checker = problem.checker || { type: problem.mode === 'stdio' ? 'tokens' : 'exact' };
  const retType = problem.mode === 'function' ? (sig.ret.k === 'void' ? sig.params[sig.outputParam ?? 0].t : sig.ret) : null;
  const ctx = { checker, retType, custom: null };
  const finish = (summary, results = []) => {
    summary.totalMs = Math.round(performance.now() - t0);
    emit({ type: 'done', summary, results });
    return { summary, results };
  };

  try {
    emit({ type: 'phase', phase: 'prepare' });
    let tests = [];
    if (kind !== 'custom') {
      const which = kind === 'probe' ? 'scaling' : kind === 'run' ? 'examples' : 'all';
      tests = await generateTests({ problem, suiteText: o.suiteText, genUrl: o.genUrl || null, which });
    }
    tests = [...tests, ...customTests.map((t) => ({ ...t, kind: 'custom', expectedText: null }))];
    if (!tests.length) return finish({ verdict: 'IE', message: 'no tests to run', passed: 0, total: 0 });
    emit({ type: 'tests', tests: tests.map((t) => ({ id: t.id, kind: t.kind, title: t.title, size: t.size })) });
    if (checker.type === 'custom' && o.checkerUrl) ctx.custom = await import(o.checkerUrl);

    emit({ type: 'phase', phase: 'engine' });
    await ensureEngine(lang, emit);

    let compiled = null, refCompiled = null;
    if (lang === 'cpp') {
      emit({ type: 'phase', phase: 'compile' });
      compiled = await compileCpp(problem, sig, code, limits.memoryMB);
      if (!compiled.ok) return finish({ verdict: 'CE', message: compiled.diagnostics, stage: compiled.stage, compileMs: compiled.ms, passed: 0, total: tests.length });
      emit({ type: 'compiled', ms: compiled.ms, cached: !!compiled.cached, warnings: compiled.warnings, longRewritten: compiled.longRewritten });
    }

    const run = async (t, kindForBudget, measureMemory = false, which = 'user') => {
      const heavy = kindForBudget === 'stress' || kindForBudget === 'scaling';
      if (lang === 'cpp') return runCpp(problem, which === 'ref' ? refCompiled : compiled, t, Math.round(limits.timeMs * (heavy ? 2 : 1) + 400));
      if (lang === 'python') return runPython(problem, which === 'ref' ? o.referenceCode : code, t, Math.round(limits.timeMs + 1500), measureMemory);
      return runSql(problem, which === 'ref' ? o.referenceCode : code, t, Math.round(limits.timeMs + 800));
    };

    // Expected outputs for custom tests come from the reference solution.
    if (customTests.length && o.referenceCode) {
      emit({ type: 'phase', phase: 'reference' });
      if (lang === 'cpp') refCompiled = await compileCpp(problem, sig, o.referenceCode, limits.memoryMB);
      if (lang !== 'cpp' || refCompiled.ok) {
        for (const t of tests.filter((x) => x.kind === 'custom')) {
          const ev = await run(t, 'custom', false, 'ref');
          if (ev.ok) t.expectedText = problem.mode === 'stdio' ? ev.output : ev.outputJson;
        }
      }
    }

    emit({ type: 'phase', phase: 'run' });
    const results = [];
    for (let i = 0; i < tests.length; i++) {
      if (signal?.aborted) break;
      const t = tests[i];
      emit({ type: 'running', index: i, id: t.id });
      let ev = await run(t, t.kind);
      // The first run of a module executes baseline-compiled wasm; near the limit, measure again warm.
      if (lang === 'cpp' && ev.ok && ev.timeMs > limits.timeMs && ev.timeMs <= 2 * limits.timeMs) {
        const again = await run(t, t.kind);
        if (again.ok && again.timeMs < ev.timeMs) ev = { ...again, rerun: true };
      }
      if (kind === 'probe' && ev.ok) {
        const again = await run(t, t.kind);
        if (again.ok && again.timeMs < ev.timeMs) ev = { ...ev, timeMs: again.timeMs };
      }
      let verdict = ev.verdict || null;
      let message = ev.message || null;
      let unchecked = false;
      if (!verdict) {
        if (ev.timeMs > limits.timeMs) { verdict = 'TLE'; message = `took ${Math.round(ev.timeMs)} ms; the limit is ${limits.timeMs} ms`; }
        else if (ev.memBytes && ev.memBytes > limits.memoryMB * MiB) { verdict = 'MLE'; message = `used ${(ev.memBytes / MiB).toFixed(1)} MB; the limit is ${limits.memoryMB} MB`; }
        else {
          const cmp = await compare(problem, ctx, t, ev);
          verdict = cmp.ok ? 'AC' : 'WA';
          message = cmp.message || null;
          unchecked = !!cmp.unchecked;
        }
      }
      const actual = isSql ? ev.outputJson : problem.mode === 'stdio' ? ev.output : ev.outputJson;
      const r = {
        index: i, id: t.id, kind: t.kind, title: t.title, note: t.note, size: t.size ?? null,
        verdict, message, unchecked, timeMs: ev.timeMs ?? null, wallMs: ev.wallMs ?? null, memBytes: ev.memBytes ?? null, rerun: !!ev.rerun,
        stdout: ev.stdout ? previewOutputText(ev.stdout, 4000) : '', stderr: ev.stderr ? previewOutputText(ev.stderr, 4000) : '',
        preview: t.preview, expected: t.expectedText != null ? previewOutputText(t.expectedText) : t.expectedPreview || null,
        actual: actual != null ? previewOutputText(actual) : null,
      };
      results.push(r);
      emit({ type: 'result', result: r });
      if (verdict === 'CE') break;
      if (verdict !== 'AC' && stopOnFirstFail && kind === 'submit') break;
      if (verdict === 'TLE' && kind !== 'submit') break; // every later test would wait out the limit too
    }

    // Python memory: tracemalloc slows code down, so peak memory comes from one extra run of the largest test.
    if (lang === 'python' && kind === 'submit' && results.length && results.every((r) => r.verdict === 'AC')) {
      const big = tests.reduce((a, b) => ((b.inputBytes || 0) > (a.inputBytes || 0) ? b : a));
      const ev = await run(big, big.kind, true);
      const r = results.find((x) => x.id === big.id);
      if (ev.ok && r) { r.memBytes = ev.memBytes; emit({ type: 'result', result: r }); }
    }

    const failing = results.find((r) => r.verdict !== 'AC') || null;
    const executed = results.length;
    const verdict = failing ? failing.verdict : executed === tests.length ? 'AC' : 'IE';
    const times = results.map((r) => r.timeMs).filter((x) => x != null);
    const mems = results.map((r) => r.memBytes).filter((x) => x != null);
    const summary = {
      verdict, failing, passed: results.filter((r) => r.verdict === 'AC').length, total: tests.length, executed,
      maxTimeMs: times.length ? Math.max(...times) : null, maxMemBytes: mems.length ? Math.max(...mems) : null,
      compileMs: compiled?.ms ?? null, limits, device, aborted: !!signal?.aborted,
    };
    if (kind === 'probe') {
      const pts = results.filter((r) => r.verdict === 'AC' && r.size);
      const time = fit(pts.map((r) => ({ n: r.size, y: r.timeMs })));
      const memFit = fit(pts.filter((r) => r.memBytes).map((r) => ({ n: r.size, y: r.memBytes })), 64 * 1024);
      summary.complexity = {
        points: results.map((r) => ({ n: r.size, ms: r.timeMs, mem: r.memBytes, verdict: r.verdict })),
        time, memory: memFit, expected: problem.complexity || null,
        timeVsExpected: compareToExpected(time.label, problem.complexity?.time),
      };
    }
    return finish(summary, results);
  } catch (err) {
    console.error(err);
    return finish({ verdict: 'IE', message: String(err && err.message || err), passed: 0, total: 0 });
  }
}
