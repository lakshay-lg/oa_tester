#!/usr/bin/env node
// Arena content tool. Zero npm dependencies: needs Node 20+, g++ and python3 on PATH.
//
//   node tools/arena.mjs build [id...]   run reference solutions, fill expected outputs, rebuild the index
//   node tools/arena.mjs check [id...]   verify everything without writing (CI uses this)
//   node tools/arena.mjs index           rebuild content/index.json only
//   node tools/arena.mjs new <id> [--mode function|stdio|design|sql] [--cpp-only]
//   node tools/arena.mjs serve [--port 8080]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { parse, stringify, pretty } from '../judge/json.js';
import { checkValue, signatureOf, pythonSpec } from '../judge/types.js';
import { buildCppProgram } from '../judge/harness-cpp.js';
import { expandTests, expandScaling, encodeInput } from '../judge/tests.js';
import { checkValueOutput, checkTextOutput, checkSqlOutput, canonicalValueText, normaliseText, hashable, sha256 } from '../judge/checkers.js';
import { limitsFor } from '../judge/limits.js';
import { ROOT, CONTENT, PROBLEMS, MCQ, COLLECTIONS, SHEETS, exists, readJson, writeJson, problemIds, mcqIds, collectionIds, sheetIds, loadProblem, loadGen, loadChecker } from './lib/content.mjs';
import { compileCpp, runCppHarness, runStdio, runPyHarness, runSql } from './lib/native.mjs';

const MODES = ['function', 'design', 'stdio'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const INLINE_LIMIT = 1500; // canonical chars; larger expected outputs are stored as a hash + preview
const BRUTE_KINDS = new Set(['example', 'edge', 'random']);

const c = { red: (s) => `\x1b[31m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m` };

class Report {
  constructor(id) { this.id = id; this.errors = []; this.warnings = []; this.notes = []; }
  error(m) { this.errors.push(m); }
  warn(m) { this.warnings.push(m); }
  note(m) { this.notes.push(m); }
  print() {
    const head = this.errors.length ? c.red('✗') : c.green('✓');
    console.log(`${head} ${c.bold(this.id)}${this.notes.length ? c.dim('  ' + this.notes.join(' · ')) : ''}`);
    for (const w of this.warnings) console.log('   ' + c.yellow('warning: ') + w);
    for (const e of this.errors) console.log('   ' + c.red('error: ') + e.split('\n').join('\n          '));
  }
}

async function saveIfChanged(path, value) {
  const next = pretty(value) + '\n';
  const cur = exists(path) ? await readFile(path, 'utf8') : '';
  if (cur !== next) await writeFile(path, next);
}

const fmtMs = (ms) => (ms < 10 ? ms.toFixed(1) : Math.round(ms)) + ' ms';

function lintCommon(meta, id, rep, companies) {
  if (meta.id !== id) rep.error(`problem.json "id" is "${meta.id}" but the folder is "${id}"`);
  if (!meta.title) rep.error('problem.json needs a "title"');
  if (!Number.isInteger(meta.number) || meta.number < 1) rep.error('problem.json needs a "number": a positive integer, shown as N° in the list (node tools/arena.mjs new assigns the next free one)');
  if (!DIFFICULTIES.includes(meta.difficulty)) rep.error(`"difficulty" must be one of ${DIFFICULTIES.join(', ')}`);
  if (!Array.isArray(meta.topics) || !meta.topics.length) rep.error('"topics" must be a non-empty array of kebab-case tags');
  for (const co of meta.companies || []) if (!companies[co]) rep.error(`company "${co}" is not defined in content/companies.json`);
  for (const t of meta.topics || []) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t)) rep.warn(`topic "${t}" should be kebab-case`);
  if (meta.type !== 'sql' && meta.languages !== undefined) {
    const ok = Array.isArray(meta.languages) && meta.languages.includes('cpp') && meta.languages.every((l) => l === 'cpp' || l === 'python');
    if (!ok) rep.error('"languages" must be ["cpp"] or ["cpp", "python"] (C++ is always the main reference)');
  }
  if (meta.cses !== undefined && !(Number.isInteger(meta.cses?.task) && meta.cses.task > 0)) rep.error('"cses" must look like {"task": 1621}: the number in https://cses.fi/problemset/task/<number>');
}

export const languagesOf = (meta) => (meta.type === 'sql' ? ['sql'] : meta.languages || ['cpp', 'python']);

async function expectedFor(value, isText, checker, retType) {
  const canonical = isText ? normaliseText(value, checker) : canonicalValueText(value, checker, retType);
  if (canonical.length <= INLINE_LIMIT || !hashable(checker, retType)) return { value, size: canonical.length };
  return { hash: await sha256(canonical), preview: canonical.slice(0, 160) + (canonical.length > 160 ? '…' : ''), size: canonical.length };
}

async function processCoding(P, write, companies) {
  const meta = P.meta;
  const rep = new Report(P.id);
  lintCommon(meta, P.id, rep, companies);
  if (!MODES.includes(meta.mode)) { rep.error(`"mode" must be one of ${MODES.join(', ')}`); return rep; }
  const hasPy = languagesOf(meta).includes('python');
  for (const f of ['statement.md', 'editorial.md', 'solution.cpp', ...(hasPy ? ['solution.py'] : []), 'tests.json']) if (!P.has(f)) rep.error(`missing ${f}`);
  if (rep.errors.length) return rep;

  let sig = null;
  try { sig = signatureOf(meta); } catch (e) { rep.error(e.message); return rep; }
  const checker = meta.checker || { type: meta.mode === 'stdio' ? 'tokens' : 'exact' };
  const isText = meta.mode === 'stdio';
  const retType = meta.mode === 'function' ? (sig.ret.k === 'void' ? sig.params[sig.outputParam ?? 0].t : sig.ret) : null;
  const customChecker = checker.type === 'custom' ? await loadChecker(P) : null;
  if (checker.type === 'custom' && !customChecker?.check) { rep.error('checker.type is "custom" but checker.js does not export check()'); return rep; }
  if (checker.storeExpected === false && checker.type !== 'custom') { rep.error('"storeExpected": false only works with a custom checker'); return rep; }

  const suite = await readJson(P.file('tests.json'));
  const gen = await loadGen(P);
  let tests;
  try {
    tests = [...expandTests(meta, suite, gen), ...expandScaling(meta, suite, gen)];
    for (const t of tests) void t.input; // force generation so generator errors surface here
  } catch (e) { rep.error(`generating tests: ${e.message}`); return rep; }
  if (!tests.some((t) => t.kind === 'example')) rep.error('tests.json needs at least one case with "kind": "example"');
  const ids = new Set();
  for (const t of tests) { if (ids.has(t.id)) rep.error(`duplicate test id "${t.id}"`); ids.add(t.id); }

  // Input shape checks.
  for (const t of tests) {
    if (meta.mode === 'function') {
      const keys = Object.keys(t.input || {});
      for (const p of sig.params) {
        if (!(p.name in (t.input || {}))) { rep.error(`${t.id}: missing argument "${p.name}"`); continue; }
        const e = checkValue(p.t, t.input[p.name], `${t.id}.${p.name}`);
        if (e) rep.error(e);
      }
      for (const k of keys) if (!sig.params.some((p) => p.name === k)) rep.error(`${t.id}: unknown argument "${k}"`);
    } else if (meta.mode === 'design') {
      const inp = t.input || {};
      if (!Array.isArray(inp.ops) || !Array.isArray(inp.args) || inp.ops.length !== inp.args.length) rep.error(`${t.id}: design input needs "ops" and "args" arrays of equal length`);
      else if (inp.ops[0] !== sig.className) rep.error(`${t.id}: first op must be the constructor "${sig.className}"`);
      else inp.ops.slice(1).forEach((op, i) => { if (!sig.methods[op]) rep.error(`${t.id}: op ${i + 1} "${op}" is not a method of ${sig.className}`); });
    } else if (typeof t.input !== 'string') rep.error(`${t.id}: stdio input must be a string`);
  }
  if (rep.errors.length) return rep;

  const inputs = tests.map((t) => encodeInput(meta, t.input));
  const timeoutMs = Math.max(20000, (meta.limits?.timeMs ?? 2000) * 10);

  // Reference: C++.
  const cpp = buildCppProgram({ mode: meta.mode, sig, code: await P.text('solution.cpp') });
  const bin = await compileCpp(cpp.source, 'ref');
  if (!bin.ok) { rep.error('solution.cpp does not compile:\n' + bin.stderr.slice(0, 3000)); return rep; }
  const cppRuns = isText ? await runStdio(bin.binary, [], inputs, { timeoutMs }) : await runCppHarness(bin.binary, inputs, { timeoutMs });

  // Reference: Python (skipped for C++-only problems).
  let pyRuns = null;
  if (hasPy) {
    try {
      pyRuns = isText ? await runStdio('python3', [P.file('solution.py')], inputs, { timeoutMs: timeoutMs * 3 }) : await runPyHarness(P.file('solution.py'), meta.mode, pythonSpec(meta), inputs);
    } catch (e) { rep.error('solution.py: ' + e.message); return rep; }
  }

  const outOf = (run) => (isText ? run.stdout : parse(run.resultText));
  const compare = async (expected, actual, test) => {
    if (customChecker) {
      const r = await customChecker.check({ input: test.input, output: actual, expected });
      return r === true || r?.ok ? { ok: true } : { ok: false, message: r?.message || 'custom checker rejected the output' };
    }
    return isText ? checkTextOutput(expected, actual, checker) : checkValueOutput(expected, actual, checker, retType);
  };

  const refOut = [];
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i], a = cppRuns[i], b = pyRuns?.[i];
    if (a.status !== 'ok') { rep.error(`${t.id}: solution.cpp ${a.status === 'timeout' ? 'timed out' : 'failed'}${a.stderr ? ': ' + a.stderr.slice(0, 800) : ''}`); continue; }
    const va = outOf(a);
    if (b) {
      if (b.status !== 'ok') { rep.error(`${t.id}: solution.py ${b.status === 'timeout' ? 'timed out' : 'failed'}: ${(b.error || b.stderr || '').slice(0, 800)}`); continue; }
      const r = await compare(va, outOf(b), t);
      if (!r.ok) rep.error(`${t.id}: solution.cpp and solution.py disagree (${r.message})`);
    }
    refOut[i] = va;
  }
  if (rep.errors.length) return rep;

  // Brute force cross-check on small tests.
  const bruteFile = P.has('brute.py') ? 'brute.py' : P.has('brute.cpp') ? 'brute.cpp' : null;
  if (bruteFile) {
    const idx = tests.map((t, i) => (BRUTE_KINDS.has(t.kind) && t.brute !== false ? i : -1)).filter((i) => i >= 0);
    const bIn = idx.map((i) => inputs[i]);
    let runs;
    if (bruteFile === 'brute.py') runs = isText ? await runStdio('python3', [P.file('brute.py')], bIn, { timeoutMs: 60000 }) : await runPyHarness(P.file('brute.py'), meta.mode, pythonSpec(meta), bIn);
    else {
      const bb = await compileCpp(buildCppProgram({ mode: meta.mode, sig, code: await P.text('brute.cpp') }).source, 'brute');
      if (!bb.ok) { rep.error('brute.cpp does not compile:\n' + bb.stderr.slice(0, 2000)); return rep; }
      runs = isText ? await runStdio(bb.binary, [], bIn, { timeoutMs: 60000 }) : await runCppHarness(bb.binary, bIn, { timeoutMs: 60000 });
    }
    let agree = 0;
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k], run = runs[k];
      if (run.status !== 'ok') { rep.error(`${tests[i].id}: ${bruteFile} failed: ${(run.error || run.stderr || run.status).slice(0, 500)}`); continue; }
      const r = await compare(refOut[i], outOf(run), tests[i]);
      if (!r.ok) rep.error(`${tests[i].id}: reference and ${bruteFile} disagree (${r.message})`);
      else agree++;
    }
    rep.note(`brute agrees on ${agree}/${idx.length}`);
  } else rep.warn('no brute.py / brute.cpp: add a slow, obviously-correct solution so random tests cross-check the reference');

  // Expected outputs: verify hand-written ones, fill the rest. A custom checker with "storeExpected": false
  // validates answers on its own, so generated tests then keep no reference output (it can be megabytes).
  const storeExpected = !(checker.type === 'custom' && checker.storeExpected === false);
  let changed = false;
  const byEntry = new Map();
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const exp = storeExpected ? await expectedFor(refOut[i], isText, checker, retType) : null;
    if (!t.generated) {
      const caseObj = suite.cases.find((x) => x.id === t.id);
      if (caseObj.output !== undefined) {
        const r = await compare(caseObj.output, refOut[i], t);
        if (!r.ok) rep.error(`${t.id}: the hand-written "output" disagrees with the reference (${r.message}). Fix the case or the solution.`);
      } else if (!storeExpected) { /* the checker judges this test without a stored answer */ }
      else if (write) { caseObj.output = refOut[i]; changed = true; } else rep.error(`${t.id}: missing "output" (run: node tools/arena.mjs build ${P.id})`);
      continue;
    }
    if (!storeExpected) {
      // The checker must accept the reference on its own (it is what visitors are judged by).
      const self = await customChecker.check({ input: t.input, output: refOut[i], expected: null });
      if (!(self === true || self?.ok)) rep.error(`${t.id}: checker.js rejects the reference output when no expected answer is given (${self?.message || 'rejected'})`);
      const entry = t.entry === 'scaling' ? suite.scaling : suite.generated.find((g) => g.id === t.entry);
      if (entry && (entry.expected || entry.expectedHash)) {
        if (write) { delete entry.expected; delete entry.expectedHash; delete entry.expectedPreview; changed = true; }
        else rep.error(`generated entry "${entry.id || 'scaling'}": stores expected outputs although checker.storeExpected is false (run build)`);
      }
      continue;
    }
    const entry = t.entry === 'scaling' ? suite.scaling : suite.generated.find((g) => g.id === t.entry);
    if (!byEntry.has(entry)) byEntry.set(entry, []);
    byEntry.get(entry)[t.index] = exp;
  }
  for (const [entry, exps] of byEntry) {
    const allInline = exps.every((e) => e.value !== undefined);
    const next = allInline ? { expected: exps.map((e) => e.value) } : {
      expectedHash: await Promise.all(exps.map(async (e) => e.hash || sha256(isText ? normaliseText(e.value, checker) : canonicalValueText(e.value, checker, retType)))),
      expectedPreview: exps.map((e) => e.preview ?? (isText ? normaliseText(e.value, checker) : canonicalValueText(e.value, checker, retType)).slice(0, 160)),
    };
    const before = stringify({ expected: entry.expected, expectedHash: entry.expectedHash, expectedPreview: entry.expectedPreview });
    const after = stringify({ expected: next.expected, expectedHash: next.expectedHash, expectedPreview: next.expectedPreview });
    if (before !== after) {
      if (write) {
        delete entry.expected; delete entry.expectedHash; delete entry.expectedPreview;
        Object.assign(entry, next);
        changed = true;
      } else rep.error(`generated entry "${entry.id || 'scaling'}": stored expected outputs are missing or stale (run build)`);
    }
  }

  // Timing sanity: the reference should sit well inside the limit on the biggest tests.
  const lim = limitsFor(meta, 'native-cpp');
  const heavy = tests.map((t, i) => ({ t, ms: cppRuns[i].ns ? cppRuns[i].ns / 1e6 : cppRuns[i].ms })).filter((x) => x.t.kind === 'stress' || x.t.kind === 'scaling');
  if (heavy.length) {
    const worst = heavy.reduce((a, b) => (b.ms > a.ms ? b : a));
    rep.note(`ref C++ max ${fmtMs(worst.ms)} (${worst.t.id}) vs ${lim.timeMs} ms limit`);
    if (worst.ms > lim.timeMs * 0.35) rep.warn(`reference C++ needs ${fmtMs(worst.ms)} on ${worst.t.id}, over a third of the ${lim.timeMs} ms limit. Raise limits.timeMs or shrink the test.`);
  } else rep.warn('no "stress" tests: add at least one max-constraint test so slow solutions get TLE');
  const pyHeavy = pyRuns ? tests.map((t, i) => ({ t, ms: (pyRuns[i].ns || 0) / 1e6 })).filter((x) => x.t.kind === 'stress') : [];
  if (pyHeavy.length && !isText) {
    const worst = pyHeavy.reduce((a, b) => (b.ms > a.ms ? b : a));
    const pyLim = (meta.limits?.timeMs ?? 2000) * (meta.limits?.pythonFactor ?? 5);
    rep.note(`ref Python max ${fmtMs(worst.ms)}`);
    if (worst.ms > pyLim * 0.5) rep.warn(`reference Python takes ${fmtMs(worst.ms)} natively on ${worst.t.id}; the Python limit is ${pyLim} ms`);
  }
  rep.note(`${tests.length} tests`);
  if (write) await saveIfChanged(P.file('tests.json'), suite);
  return rep;
}

async function processSqlProblem(P, write, companies) {
  const meta = P.meta;
  const rep = new Report(P.id);
  lintCommon(meta, P.id, rep, companies);
  for (const f of ['statement.md', 'editorial.md', 'solution.sql', 'tests.json']) if (!P.has(f)) rep.error(`missing ${f}`);
  if (!meta.sql?.tables) rep.error('problem.json needs "sql": {"tables": {"name": [["col", "TYPE"], ...]}}');
  if (rep.errors.length) return rep;
  const suite = await readJson(P.file('tests.json'));
  const gen = await loadGen(P);
  const tests = expandTests({ ...meta, mode: 'sql' }, suite, gen);
  for (const t of tests) {
    for (const name of Object.keys(t.input || {})) if (!meta.sql.tables[name]) rep.error(`${t.id}: unknown table "${name}"`);
    for (const [name, rows] of Object.entries(t.input || {})) {
      const width = meta.sql.tables[name]?.length;
      rows.forEach((r, k) => { if (!Array.isArray(r) || r.length !== width) rep.error(`${t.id}: ${name} row ${k + 1} needs ${width} values`); });
    }
  }
  if (rep.errors.length) return rep;
  const query = await P.text('solution.sql');
  const results = await runSql({ tables: meta.sql.tables, query, tests: tests.map((t) => t.input) });
  let changed = false;
  const opts = { ordered: !!meta.sql.ordered, checkColumnNames: !!meta.sql.checkColumnNames };
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i], r = results[i];
    if (r.status !== 'ok') { rep.error(`${t.id}: solution.sql failed: ${r.error}`); continue; }
    const out = { columns: r.columns, rows: r.rows };
    if (!t.generated) {
      const caseObj = suite.cases.find((x) => x.id === t.id);
      if (caseObj.output !== undefined) {
        const v = checkSqlOutput(caseObj.output, out, opts);
        if (!v.ok) rep.error(`${t.id}: hand-written output disagrees with solution.sql (${v.message})`);
      } else if (write) { caseObj.output = out; changed = true; } else rep.error(`${t.id}: missing "output" (run build)`);
    } else {
      const entry = suite.generated.find((g) => g.id === t.entry);
      entry.expected = entry.expected || [];
      if (stringify(entry.expected[t.index]) !== stringify(out)) {
        if (write) { entry.expected[t.index] = out; changed = true; } else rep.error(`${t.id}: stored expected output is missing or stale (run build)`);
      }
    }
  }
  if (P.has('brute.sql')) {
    const alt = await runSql({ tables: meta.sql.tables, query: await P.text('brute.sql'), tests: tests.map((t) => t.input) });
    let agree = 0;
    alt.forEach((r, i) => {
      if (r.status !== 'ok') return rep.error(`${tests[i].id}: brute.sql failed: ${r.error}`);
      const v = checkSqlOutput({ columns: results[i].columns, rows: results[i].rows }, { columns: r.columns, rows: r.rows }, opts);
      if (!v.ok) rep.error(`${tests[i].id}: solution.sql and brute.sql disagree (${v.message})`); else agree++;
    });
    rep.note(`brute.sql agrees on ${agree}/${tests.length}`);
  }
  rep.note(`${tests.length} tests`);
  if (write) await saveIfChanged(P.file('tests.json'), suite);
  return rep;
}

async function checkMcqSet(id, companies) {
  const rep = new Report(`mcq/${id}`);
  const set = await readJson(join(MCQ, `${id}.json`));
  if (set.id !== id) rep.error(`"id" is "${set.id}" but the file is ${id}.json`);
  if (!set.title) rep.error('needs a "title"');
  if (!Array.isArray(set.questions) || !set.questions.length) { rep.error('needs a non-empty "questions" array'); return rep; }
  for (const co of set.companies || []) if (!companies[co]) rep.error(`company "${co}" is not in content/companies.json`);
  const seen = new Set();
  set.questions.forEach((q, i) => {
    const where = `question ${i + 1}${q.id ? ` (${q.id})` : ''}`;
    if (!q.id) rep.error(`${where}: needs an "id"`);
    else if (seen.has(q.id)) rep.error(`${where}: duplicate id`);
    seen.add(q.id);
    const type = q.type || 'single';
    if (!q.prompt) rep.error(`${where}: needs a "prompt"`);
    if (type === 'single' || type === 'multiple') {
      if (!Array.isArray(q.options) || q.options.length < 2) rep.error(`${where}: needs at least two "options"`);
      const ans = type === 'single' ? [q.answer] : q.answer;
      if (!Array.isArray(ans) || !ans.length || ans.some((a) => !Number.isInteger(a) || a < 0 || a >= (q.options?.length || 0))) rep.error(`${where}: "answer" must be ${type === 'single' ? 'an option index' : 'an array of option indexes'} (0-based)`);
      if (type === 'multiple' && new Set(ans).size !== ans.length) rep.error(`${where}: duplicate indexes in "answer"`);
      if (new Set(q.options || []).size !== (q.options || []).length) rep.warn(`${where}: two options are identical`);
    } else if (type === 'numeric') {
      if (typeof q.answer !== 'number') rep.error(`${where}: numeric "answer" must be a number`);
    } else if (type === 'text') {
      if (!(typeof q.answer === 'string' || (Array.isArray(q.answer) && q.answer.every((a) => typeof a === 'string')))) rep.error(`${where}: text "answer" must be a string or array of strings`);
    } else rep.error(`${where}: unknown type "${type}"`);
    if (!q.explanation) rep.warn(`${where}: no "explanation"`);
  });
  rep.note(`${set.questions.length} questions`);
  return rep;
}

async function checkCollection(id, companies, known) {
  const rep = new Report(`collection/${id}`);
  const col = await readJson(join(COLLECTIONS, `${id}.json`));
  if (col.id !== id) rep.error(`"id" is "${col.id}" but the file is ${id}.json`);
  if (!col.title) rep.error('needs a "title"');
  if (col.company && !companies[col.company]) rep.error(`company "${col.company}" is not in content/companies.json`);
  for (const it of col.items || []) {
    if (it.type === 'problem' && !known.problems.has(it.id)) rep.error(`item problem "${it.id}" does not exist`);
    if (it.type === 'mcq' && !known.mcq.has(it.id)) rep.error(`item mcq set "${it.id}" does not exist`);
    if (!['problem', 'mcq'].includes(it.type)) rep.error(`item type must be "problem" or "mcq"`);
  }
  rep.note(`${(col.items || []).length} items`);
  return rep;
}

async function checkSheet(id, known) {
  const rep = new Report(`sheet/${id}`);
  const sh = await readJson(join(SHEETS, `${id}.json`));
  if (sh.id !== id) rep.error(`"id" is "${sh.id}" but the file is ${id}.json`);
  if (!sh.title) rep.error('needs a "title"');
  if (!Array.isArray(sh.sections) || !sh.sections.length) { rep.error('needs a non-empty "sections" array'); return rep; }
  const sectionIds = new Set(), urls = new Map();
  let items = 0, built = 0;
  for (const sec of sh.sections) {
    if (!sec.id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sec.id)) rep.error(`section "${sec.title}": "id" must be kebab-case`);
    if (sectionIds.has(sec.id)) rep.error(`duplicate section id "${sec.id}"`);
    sectionIds.add(sec.id);
    if (!sec.title) rep.error(`section "${sec.id}": needs a "title"`);
    for (const it of sec.items || []) {
      items++;
      const where = `${sec.id} / ${it.title || '(untitled)'}`;
      if (!it.title) rep.error(`${where}: needs a "title"`);
      if (!/^https:\/\//.test(it.url || '')) rep.error(`${where}: "url" must be an https link to the original problem`);
      else if (urls.has(it.url)) rep.warn(`${where}: same url as ${urls.get(it.url)}`);
      else urls.set(it.url, where);
      if (it.problem) {
        built++;
        if (!known.problems.has(it.problem)) rep.error(`${where}: problem "${it.problem}" does not exist in content/problems`);
        else if (it.cses) {
          const meta = (await loadProblem(it.problem)).meta;
          if (meta.cses?.task !== it.cses) rep.error(`${where}: problem "${it.problem}" has cses.task ${meta.cses?.task ?? 'unset'}, the sheet says ${it.cses}`);
        }
      }
      if (it.cses !== undefined && !(Number.isInteger(it.cses) && it.url === `https://cses.fi/problemset/task/${it.cses}`)) rep.error(`${where}: "cses" ${it.cses} does not match its url`);
    }
  }
  rep.note(`${sh.sections.length} sections · ${items} problems · ${built} on the site`);
  return rep;
}

async function buildIndex() {
  const companies = exists(join(CONTENT, 'companies.json')) ? await readJson(join(CONTENT, 'companies.json')) : {};
  const problems = [];
  const OPTIONAL = ['editorial.md', 'starter.cpp', 'starter.py', 'starter.sql', 'checker.js'];
  for (const id of await problemIds()) {
    const P = await loadProblem(id);
    const m = P.meta;
    problems.push({
      id, number: m.number ?? null, title: m.title, type: m.type || 'coding', mode: m.type === 'sql' ? 'sql' : m.mode, difficulty: m.difficulty, topics: m.topics || [],
      companies: m.companies || [], source: m.source || null, added: m.added || null, languages: languagesOf(m),
      files: OPTIONAL.filter((f) => P.has(f)), cses: m.cses?.task ?? null, sheets: [],
    });
  }
  problems.sort((a, b) => (a.number ?? 1e9) - (b.number ?? 1e9) || (a.id < b.id ? -1 : 1));
  const mcq = [];
  for (const id of await mcqIds()) {
    const s = await readJson(join(MCQ, `${id}.json`));
    const topics = [...new Set(s.questions.map((q) => q.topic).filter(Boolean))].sort();
    mcq.push({ id, title: s.title, description: s.description || null, companies: s.companies || [], topics, count: s.questions.length, timeLimitMin: s.timeLimitMin || null, marking: s.marking || null, source: s.source || null, added: s.added || null });
  }
  const collections = [];
  for (const id of await collectionIds()) {
    const col = await readJson(join(COLLECTIONS, `${id}.json`));
    collections.push({ id, title: col.title, company: col.company || null, date: col.date || null, platform: col.platform || null, durationMin: col.durationMin || null, items: col.items || [] });
  }
  const companyList = Object.entries(companies).map(([id, co]) => ({
    id, name: co.name, short: co.short || co.name, about: co.about || null,
    problems: problems.filter((p) => p.companies.includes(id)).length,
    mcqSets: mcq.filter((s) => s.companies.includes(id)).length,
    mcqQuestions: mcq.filter((s) => s.companies.includes(id)).reduce((a, s) => a + s.count, 0),
    collections: collections.filter((x) => x.company === id).length,
  }));
  const topicCount = {};
  for (const p of problems) for (const t of p.topics) topicCount[t] = (topicCount[t] || 0) + 1;
  const sheets = [];
  for (const id of await sheetIds()) {
    const sh = await readJson(join(SHEETS, `${id}.json`));
    const sections = (sh.sections || []).map((sec) => ({
      id: sec.id, title: sec.title, count: (sec.items || []).length, built: (sec.items || []).filter((it) => it.problem).length,
      items: (sec.items || []).map((it) => ({ title: it.title, url: it.url, problem: it.problem || null, ...(it.cses ? { cses: it.cses } : {}) })),
    }));
    for (const sec of sh.sections || []) for (const it of sec.items || []) {
      const p = it.problem && problems.find((x) => x.id === it.problem);
      if (p && !p.sheets.includes(id)) p.sheets.push(id);
    }
    sheets.push({ id, title: sh.title, short: sh.short || sh.title, description: sh.description || null, url: sh.url || null, sections,
      count: sections.reduce((a, x) => a + x.count, 0), built: sections.reduce((a, x) => a + x.built, 0) });
  }
  const body = { problems, mcq, collections, sheets, companies: companyList, topics: Object.entries(topicCount).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([id, count]) => ({ id, count })) };
  const version = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 12);
  return { version, ...body };
}

async function runAll(ids, write) {
  const companies = exists(join(CONTENT, 'companies.json')) ? await readJson(join(CONTENT, 'companies.json')) : {};
  const allProblems = await problemIds();
  const targets = ids.length ? ids : allProblems;
  const reports = [];
  for (const id of targets) {
    if (!allProblems.includes(id)) { const r = new Report(id); r.error(`no folder content/problems/${id} with a problem.json`); reports.push(r); r.print(); continue; }
    const P = await loadProblem(id);
    let r;
    try { r = P.meta.type === 'sql' ? await processSqlProblem(P, write, companies) : await processCoding(P, write, companies); } catch (e) { r = new Report(id); r.error(e.stack || String(e)); }
    r.print();
    reports.push(r);
  }
  if (!ids.length) {
    const numbers = new Map();
    for (const id of allProblems) {
      const n = (await loadProblem(id)).meta.number;
      if (numbers.has(n)) { const r = new Report(id); r.error(`"number" ${n} is also used by ${numbers.get(n)}`); r.print(); reports.push(r); }
      else numbers.set(n, id);
    }
    const known = { problems: new Set(allProblems), mcq: new Set(await mcqIds()) };
    for (const id of await mcqIds()) { const r = await checkMcqSet(id, companies); r.print(); reports.push(r); }
    for (const id of await collectionIds()) { const r = await checkCollection(id, companies, known); r.print(); reports.push(r); }
    for (const id of await sheetIds()) { const r = await checkSheet(id, known); r.print(); reports.push(r); }
  }
  const index = await buildIndex();
  const indexPath = join(CONTENT, 'index.json');
  const current = exists(indexPath) ? await readFile(indexPath, 'utf8') : '';
  const next = JSON.stringify(index, null, 1) + '\n';
  if (current !== next) {
    if (write) { await writeFile(indexPath, next); console.log(c.dim(`content/index.json updated (version ${index.version})`)); }
    else { const r = new Report('content/index.json'); r.error('out of date (run: node tools/arena.mjs build)'); r.print(); reports.push(r); }
  }
  const failed = reports.filter((r) => r.errors.length);
  console.log(failed.length ? c.red(`\n${failed.length} item(s) with errors`) : c.green(`\nall ${reports.length} item(s) OK`));
  return failed.length ? 1 : 0;
}

// ---------- scaffolding ----------
const TEMPLATES = {
  function: {
    'problem.json': (id) => ({
      id, title: 'TITLE', type: 'coding', mode: 'function', difficulty: 'medium', topics: ['arrays'], companies: [], source: 'WHERE THIS CAME FROM', added: new Date().toISOString().slice(0, 10),
      signature: { name: 'solve', style: 'function', params: [{ name: 'nums', type: 'int[]' }], returns: 'int', cppParams: 'value' },
      limits: { timeMs: 2000, memoryMB: 256 }, checker: { type: 'exact' }, complexity: { time: 'O(n)', space: 'O(1)' },
      hints: ['First hint: restate the problem.', 'Second hint: the key observation.', 'Third hint: the algorithm.'], notes: [],
    }),
    'solution.cpp': () => 'int solve(vector<int> nums) {\n    long long s = 0;\n    for (int x : nums) s += x;\n    return (int)s;\n}\n',
    'solution.py': () => 'def solve(nums):\n    return sum(nums)\n',
    'brute.py': () => 'def solve(nums):\n    total = 0\n    for x in nums:\n        total += x\n    return total\n',
    'tests.json': () => ({
      cases: [
        { id: 'ex1', kind: 'example', title: 'Example 1', input: { nums: [1, 2, 3] }, output: 6, explanation: '1 + 2 + 3 = 6.' },
        { id: 'single', kind: 'edge', title: 'Single element', input: { nums: [5] } },
      ],
      generated: [
        { id: 'random-small', kind: 'random', title: 'Random small', generator: 'random', params: { n: 8, maxAbs: 20 }, seeds: [1, 2, 3, 4, 5, 6, 7, 8] },
        { id: 'stress-max', kind: 'stress', title: 'n at the maximum', generator: 'random', params: { n: 200000, maxAbs: 1000 }, seeds: [1] },
      ],
      scaling: { generator: 'random', params: { maxAbs: 1000 }, sizeParam: 'n', sizes: [25000, 50000, 100000, 200000], seed: 1 },
    }),
    'gen.js': () => '// Test generators: export functions (rng, params) => input object keyed by parameter name.\n// rng: int(lo, hi), bigint(lo, hi), bool(p), pick(arr), shuffle(arr), ints(n, lo, hi), distinct(n, lo, hi), perm(n), string(n, alphabet)\nexport function random(rng, { n, maxAbs }) {\n  return { nums: rng.ints(n, -maxAbs, maxAbs) };\n}\n',
  },
};
TEMPLATES.stdio = {
  ...TEMPLATES.function,
  'problem.json': (id) => ({ ...TEMPLATES.function['problem.json'](id), mode: 'stdio', signature: undefined, checker: { type: 'tokens' } }),
  'solution.cpp': () => '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long s = 0;\n    for (int i = 0; i < n; i++) { long long x; cin >> x; s += x; }\n    cout << s << "\\n";\n}\n',
  'solution.py': () => 'import sys\n\ndata = sys.stdin.read().split()\nn = int(data[0])\nprint(sum(map(int, data[1:1 + n])))\n',
  'brute.py': () => 'n = int(input())\nprint(sum(int(x) for x in input().split()[:n]))\n',
  'tests.json': () => ({
    cases: [{ id: 'ex1', kind: 'example', title: 'Example 1', input: '3\n1 2 3\n', output: '6\n', explanation: '1 + 2 + 3 = 6.' }],
    generated: [{ id: 'random-small', kind: 'random', title: 'Random small', generator: 'random', params: { n: 8, maxAbs: 20 }, seeds: [1, 2, 3, 4, 5] }, { id: 'stress-max', kind: 'stress', title: 'n at the maximum', generator: 'random', params: { n: 200000, maxAbs: 1000 }, seeds: [1] }],
    scaling: { generator: 'random', params: { maxAbs: 1000 }, sizeParam: 'n', sizes: [25000, 50000, 100000, 200000], seed: 1 },
  }),
  'gen.js': () => '// stdio generators return the full input text.\nexport function random(rng, { n, maxAbs }) {\n  return `${n}\\n${rng.ints(n, -maxAbs, maxAbs).join(\' \')}\\n`;\n}\n',
};
TEMPLATES.design = {
  ...TEMPLATES.function,
  'problem.json': (id) => ({
    ...TEMPLATES.function['problem.json'](id), mode: 'design', signature: undefined,
    design: { className: 'Counter', ctor: { params: [] }, methods: { add: { params: [{ name: 'x', type: 'int' }], returns: 'void' }, total: { params: [], returns: 'long' } } },
  }),
  'solution.cpp': () => 'class Counter {\n    long long s = 0;\npublic:\n    Counter() {}\n    void add(int x) { s += x; }\n    long long total() { return s; }\n};\n',
  'solution.py': () => 'class Counter:\n    def __init__(self):\n        self.s = 0\n\n    def add(self, x):\n        self.s += x\n\n    def total(self):\n        return self.s\n',
  'brute.py': () => 'class Counter:\n    def __init__(self):\n        self.items = []\n\n    def add(self, x):\n        self.items.append(x)\n\n    def total(self):\n        return sum(self.items)\n',
  'tests.json': () => ({
    cases: [{ id: 'ex1', kind: 'example', title: 'Example 1', input: { ops: ['Counter', 'add', 'add', 'total'], args: [[], [2], [3], []] }, output: [null, null, null, 5] }],
    generated: [{ id: 'random-small', kind: 'random', title: 'Random operations', generator: 'random', params: { q: 20 }, seeds: [1, 2, 3] }, { id: 'stress-max', kind: 'stress', title: 'Many operations', generator: 'random', params: { q: 200000 }, seeds: [1] }],
  }),
  'gen.js': () => 'export function random(rng, { q }) {\n  const ops = [\'Counter\'], args = [[]];\n  for (let i = 0; i < q; i++) {\n    if (rng.bool(0.7)) { ops.push(\'add\'); args.push([rng.int(-1000, 1000)]); } else { ops.push(\'total\'); args.push([]); }\n  }\n  return { ops, args };\n}\n',
};
TEMPLATES.sql = {
  'problem.json': (id) => ({
    id, title: 'TITLE', type: 'sql', difficulty: 'medium', topics: ['sql'], companies: [], source: 'WHERE THIS CAME FROM', added: new Date().toISOString().slice(0, 10),
    sql: { dialect: 'sqlite', tables: { orders: [['id', 'INTEGER'], ['amount', 'INTEGER']] }, ordered: false }, hints: ['Hint.'], notes: [],
  }),
  'solution.sql': () => 'SELECT SUM(amount) AS total FROM orders;\n',
  'tests.json': () => ({ cases: [{ id: 'ex1', kind: 'example', title: 'Example 1', input: { orders: [[1, 10], [2, 32]] }, output: { columns: ['total'], rows: [[42]] } }, { id: 'empty', kind: 'edge', title: 'Empty table', input: { orders: [] } }] }),
};

async function scaffold(id, mode, cppOnly = false) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error('id must be kebab-case, e.g. two-sum');
  const dir = join(PROBLEMS, id);
  if (exists(dir)) throw new Error(`content/problems/${id} already exists`);
  const tpl = TEMPLATES[mode];
  if (!tpl) throw new Error(`unknown mode ${mode}`);
  let number = 0;
  for (const other of await problemIds()) number = Math.max(number, (await loadProblem(other)).meta.number || 0);
  number += 1;
  await mkdir(dir, { recursive: true });
  for (const [name, make] of Object.entries(tpl)) {
    if (cppOnly && name === 'solution.py') continue;
    let v = make(id);
    if (name === 'problem.json') v = { id: v.id, title: v.title, number, ...v, ...(cppOnly ? { languages: ['cpp'] } : {}) };
    await writeFile(join(dir, name), typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n');
  }
  await writeFile(join(dir, 'statement.md'), 'Describe the task here. Use `code` for identifiers.\n\n## Input\n\n## Output\n\n## Constraints\n\n- `1 ≤ n ≤ 2·10⁵`\n');
  await writeFile(join(dir, 'editorial.md'), '## Approach\n\n1. ...\n\n## Complexity\n\nTime O(n), space O(1).\n\n## Pitfalls\n\n- ...\n');
  console.log(`created content/problems/${id} (${mode}, N° ${number}). Edit the files, then run: node tools/arena.mjs build ${id}`);
}

// ---------- static server ----------
async function serve(port) {
  const { createServer } = await import('node:http');
  const { stat } = await import('node:fs/promises');
  const { extname, normalize } = await import('node:path');
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm', '.gz': 'application/gzip', '.zip': 'application/zip', '.tar': 'application/x-tar', '.md': 'text/markdown; charset=utf-8', '.py': 'text/plain; charset=utf-8', '.cpp': 'text/plain; charset=utf-8', '.sql': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' };
  createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
      let file = join(ROOT, p);
      if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
      let st = await stat(file).catch(() => null);
      if (st && st.isDirectory()) { file = join(file, 'index.html'); st = await stat(file).catch(() => null); }
      if (!st) { res.writeHead(404, { 'content-type': 'text/plain' }).end('not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'content-length': st.size });
      const { createReadStream } = await import('node:fs');
      createReadStream(file).pipe(res);
    } catch (e) { res.writeHead(500).end(String(e)); }
  }).listen(port, '127.0.0.1', () => console.log(`Arena on http://127.0.0.1:${port}/`));
}

// ---------- main ----------
const [cmd, ...rest] = process.argv.slice(2);
const flag = (name, def) => { const i = rest.indexOf(`--${name}`); if (i < 0) return def; const v = rest[i + 1]; rest.splice(i, 2); return v; };
try {
  if (cmd === 'build') process.exit(await runAll(rest, true));
  else if (cmd === 'check') process.exit(await runAll(rest, false));
  else if (cmd === 'index') { const idx = await buildIndex(); await writeFile(join(CONTENT, 'index.json'), JSON.stringify(idx, null, 1) + '\n'); console.log(`index ${idx.version}: ${idx.problems.length} problems, ${idx.mcq.length} MCQ sets, ${idx.collections.length} collections`); }
  else if (cmd === 'new') {
    const cppOnly = rest.includes('--cpp-only');
    const mode = flag('mode', 'function');
    await scaffold(rest.filter((a) => a !== '--cpp-only')[0], mode, cppOnly);
  }
  else if (cmd === 'serve') await serve(Number(flag('port', '8080')));
  else {
    console.log('usage: node tools/arena.mjs build|check [id...] | index | new <id> [--mode function|stdio|design|sql] [--cpp-only] | serve [--port 8080]');
    process.exit(cmd ? 1 : 0);
  }
} catch (e) {
  console.error(c.red(e.message));
  process.exit(1);
}
