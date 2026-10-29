// Checks the fast cin/cout shim against native g++ (no shim): same stdout bytes for every case.
//   node tests/e2e/run-fastio.cjs http://127.0.0.1:8090 [filter]
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const os = require('node:os');

const base = process.argv[2] || 'http://127.0.0.1:8090';
const filter = process.argv[3] || '';
const cases = require('./fastio-cases.cjs').filter((c) => c.name.includes(filter));
const prefix = '#include <bits/stdc++.h>\nusing namespace std;\n';

const dir = mkdtempSync(join(os.tmpdir(), 'fastio-'));
for (const [i, c] of cases.entries()) {
  const src = join(dir, `c${i}.cpp`), bin = join(dir, `c${i}`);
  writeFileSync(src, c.code.startsWith('#include') ? c.code : prefix + c.code);
  execFileSync('g++', ['-std=c++17', '-O2', '-o', bin, src]);
  c.expected = execFileSync(bin, [], { input: c.input, maxBuffer: 64 << 20, stdio: ['pipe', 'pipe', 'ignore'] }).toString();
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(base + '/tests/e2e/engine.html');
  await page.waitForFunction(() => window.__ready === true);
  const results = await page.evaluate(async ({ cases, prefix }) => {
    const { hosts } = await import('/engines/hosts.js');
    const { buildCppProgram } = await import('/judge/harness-cpp.js');
    await Promise.all([hosts.compiler.init(), hosts.runner.init()]);
    const out = [];
    for (const c of cases) {
      const code = c.code.startsWith('#include') ? c.code : prefix + c.code;
      const row = { name: c.name };
      for (const fastio of c.perf ? [false, true] : [true]) {
        const { source, fastio: used } = buildCppProgram({ mode: 'stdio', sig: null, code, lp64: true, fastio });
        const r = await hosts.compiler.job({ type: 'compile', source, memoryMB: 256 }, null);
        if (!r.ok) { row.error = r.diagnostics.slice(0, 600); break; }
        const module = await WebAssembly.compile(r.wasm);
        const run = await hosts.runner.job({ type: 'run', module, tests: [{ stdin: c.input }], stackBytes: r.stackBytes, maxMemoryBytes: r.maxMemoryBytes }, 20000);
        const res = run.result;
        if (fastio) { row.stdout = res.stdout; row.status = res.status; row.shim = used; row.ms = +res.wallMs.toFixed(1); }
        else row.msWithout = +res.wallMs.toFixed(1);
      }
      out.push(row);
    }
    return out;
  }, { cases: cases.map(({ name, code, input, perf }) => ({ name, code, input, perf })), prefix });
  let failures = 0;
  for (const [i, r] of results.entries()) {
    const ok = !r.error && r.stdout === cases[i].expected;
    if (!ok) failures++;
    const timing = r.msWithout != null ? ` · ${r.msWithout} ms → ${r.ms} ms` : ` · ${r.ms} ms`;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${r.name}${r.shim ? '' : ' (no shim)'}${timing}`);
    if (!ok) console.log(r.error || `   expected ${JSON.stringify(cases[i].expected.slice(0, 200))}\n   got      ${JSON.stringify((r.stdout || '').slice(0, 200))} (${r.status})`);
  }
  await browser.close();
  console.log(failures ? `${failures} case(s) failed` : `all ${results.length} fast-I/O cases match g++`);
  process.exit(failures ? 1 : 0);
})();
