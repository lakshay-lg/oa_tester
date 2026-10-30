// End-to-end flows through the real UI: submit in each language, compile errors, custom tests,
// MCQ practice and test, a mock OA, problem-page navigation, the theme picker and the command palette.
//   node tests/e2e/ui-flows.cjs http://127.0.0.1:8090 [screenshot-dir] [flow ...]
const { chromium } = require('playwright');

const base = process.argv[2] || 'http://127.0.0.1:8090';
const shots = process.argv[3] && !/^[a-z-]+$/.test(process.argv[3]) ? process.argv[3] : null;
const only = process.argv.slice(shots ? 4 : 3);

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`); };

async function setCode(page, code) {
  await page.evaluate(async (text) => {
    const { EditorView } = await import('@codemirror/view');
    const view = EditorView.findFromDOM(document.querySelector('.cm-editor'));
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
  }, code);
}

const fetchText = (page, path) => page.evaluate(async (p) => (await fetch(p)).text(), path);

async function waitVerdict(page, timeout = 240000) {
  await page.waitForFunction(() => {
    const head = document.querySelector('.console-panel .result-head');
    return head && head.querySelector('.verdict') && !head.querySelector('.spinner');
  }, null, { timeout });
  return page.evaluate(() => ({
    verdict: document.querySelector('.console-panel .result-head .verdict')?.textContent.trim(),
    tests: document.querySelector('.console-panel .result-head .mono')?.textContent.trim(),
  }));
}

async function waitCE(page, timeout = 240000) {
  await page.waitForFunction(() => /Compilation error/.test(document.querySelector('.console-panel')?.textContent || ''), null, { timeout });
}

async function snap(page, name) { if (shots) await page.screenshot({ path: `${shots}/flow-${name}.png` }); }

const FLOWS = {
  async 'cpp-submit'(page) {
    await page.goto(`${base}/#/p/sum-pairs`);
    await page.waitForSelector('.cm-editor');
    await setCode(page, await fetchText(page, 'content/problems/sum-pairs/solution.cpp'));
    await page.click('button:has-text("Submit")');
    const v = await waitVerdict(page);
    check('C++ reference is Accepted', v.verdict === 'Accepted', `${v.verdict} · ${v.tests}`);
    await page.waitForFunction(() => /Scaling/.test(document.querySelector('.metrics')?.textContent || '') && !document.querySelector('.metrics .spinner'), null, { timeout: 120000 }).catch(() => {});
    const scaling = await page.evaluate(() => [...document.querySelectorAll('.metric')].find((m) => /Scaling/.test(m.textContent))?.textContent);
    check('auto scaling probe reports a class', /O\(/.test(scaling || ''), scaling);
    const nextUp = await page.locator('.next-up a').getAttribute('href').catch(() => null);
    check('Accepted offers the next problem', nextUp === '#/p/thread-stack?list=all', nextUp);
    await snap(page, 'cpp-accepted');
    await page.click('[role=tab]:has-text("Submissions")');
    await page.waitForSelector('.ws-left table tbody tr');
    check('submission is listed', (await page.locator('.ws-left table tbody tr').count()) >= 1);
  },
  async 'cpp-wrong'(page) {
    await page.goto(`${base}/#/p/sum-pairs`);
    await page.waitForSelector('.cm-editor');
    await setCode(page, 'long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) {\n    long c = 0;\n    for (size_t i = 0; i < arr.size(); i++) for (size_t j = i + 1; j < arr.size(); j++) { long s = arr[i] + arr[j]; if (s >= lowerLimit && s <= upperLimit) c++; }\n    return c;\n}\n');
    await page.click('button:has-text("Submit")');
    const v = await waitVerdict(page);
    check('unordered-pairs solution is rejected', v.verdict === 'Wrong answer', `${v.verdict} · ${v.tests}`);
    const detail = await page.locator('.detail').textContent();
    check('failing test detail shows expected and actual', /Expected/.test(detail) && /Your return value/.test(detail));
    await snap(page, 'cpp-wrong');
  },
  async 'cpp-compile-error'(page) {
    await page.goto(`${base}/#/p/sum-pairs`);
    await page.waitForSelector('.cm-editor');
    await setCode(page, 'long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) {\n    return undefined_name;\n}\n');
    await page.click('button:has-text("Run")');
    await waitCE(page);
    await page.waitForSelector('.cm-lintRange-error', { timeout: 5000 }).catch(() => {});
    check('compile error is underlined in the editor', (await page.locator('.cm-lintRange-error').count()) > 0);
    check('diagnostic jump button points at line 2', (await page.locator('button:has-text("line 2")').count()) > 0);
    await snap(page, 'cpp-ce');
  },
  async 'python-run-custom'(page) {
    await page.goto(`${base}/#/p/sum-pairs`);
    await page.waitForSelector('.cm-editor');
    await page.selectOption('.toolbar select', 'python');
    await page.waitForFunction(() => /solution\.py/.test(document.querySelector('.toolbar .file')?.textContent || ''));
    await setCode(page, await fetchText(page, 'content/problems/sum-pairs/solution.py'));
    await page.click('[role=tab]:has-text("Test cases")');
    await page.click('button:has-text("Add test")');
    const area = page.locator('.console-panel textarea').first();
    await area.fill('[1, 2, 3, 4]');
    await page.click('button:has-text("Run")');
    const v = await waitVerdict(page);
    check('Python run of examples + custom test passes', v.verdict === 'Accepted', `${v.verdict} · ${v.tests}`);
    const chips = await page.locator('.tchip').allTextContents();
    check('custom test ran', chips.some((c) => /custom/i.test(c)), chips.join(' | '));
    await page.click('button:has-text("Submit")');
    const s = await waitVerdict(page);
    check('Python reference is Accepted', s.verdict === 'Accepted', `${s.verdict} · ${s.tests}`);
    await snap(page, 'python-accepted');
  },
  async 'python-error'(page) {
    await page.goto(`${base}/#/p/count-nice-subarrays`);
    await page.waitForSelector('.cm-editor');
    await page.selectOption('.toolbar select', 'python');
    await page.waitForFunction(() => /solution\.py/.test(document.querySelector('.toolbar .file')?.textContent || ''));
    await setCode(page, 'import sys\ndata = sys.stdin.read().split()\nprint(1 // 0)\n');
    await page.click('button:has-text("Run")');
    const v = await waitVerdict(page);
    check('Python exception is a runtime error', v.verdict === 'Runtime error', v.verdict);
    check('traceback line is marked', (await page.locator('.cm-lintRange-error').count()) > 0);
  },
  async 'sql-submit'(page) {
    await page.goto(`${base}/#/p/prepaid-wallet-balance`);
    await page.waitForSelector('.cm-editor');
    await setCode(page, await fetchText(page, 'content/problems/prepaid-wallet-balance/solution.sql'));
    await page.click('button:has-text("Submit")');
    const v = await waitVerdict(page);
    check('SQL reference is Accepted', v.verdict === 'Accepted', `${v.verdict} · ${v.tests}`);
    await setCode(page, 'SELECT SUM(amount) - 60 AS closing_balance FROM wallet_log;');
    await page.click('button:has-text("Submit")');
    const w = await waitVerdict(page);
    check('naive SQL is rejected', w.verdict === 'Wrong answer', `${w.verdict} · ${w.tests}`);
    await snap(page, 'sql-wrong');
  },
  async 'mcq'(page) {
    await page.goto(`${base}/#/mcq/amex-dsa-2026-10-27/practice`);
    await page.waitForSelector('.opt');
    // The keyboard handler attaches just after the first paint; retry instead of racing it.
    for (let i = 0; i < 5 && !(await page.locator('.explain').count()); i++) {
      await page.keyboard.press('1');
      await page.waitForSelector('.explain', { timeout: 1000 }).catch(() => {});
    }
    const fb = await page.locator('.explain').textContent();
    check('practice shows feedback after a key press', /Correct|Not quite/.test(fb), fb.slice(0, 60));
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => /Q 02/.test(document.querySelector('.quiz-bar')?.textContent || ''));
    check('arrow key moves to the next question', true);
    await snap(page, 'mcq-practice');
    await page.goto(`${base}/#/mcq/amex-2026-08/test`);
    await page.waitForSelector('.opt');
    check('test mode shows a timer', (await page.locator('.timer').count()) > 0);
    for (let i = 0; i < 4; i++) { await page.locator('.opt').first().click(); if (i < 3) await page.click('button:has-text("Next")'); }
    await page.click('.quiz-side button:has-text("Submit test")');
    await page.waitForSelector('.score-big');
    const sc = await page.locator('.score-big').textContent();
    check('test result shows a score', /\d/.test(sc), sc.replace(/\s+/g, ' '));
    await page.click('button:has-text("Review answers")');
    await page.waitForSelector('text=Review');
    await snap(page, 'mcq-review');
  },
  async 'mock'(page) {
    await page.goto(`${base}/#/oa/amex-dsa-2026-10-27/run`);
    await page.click('button:has-text("Start now")');
    await page.waitForSelector('.mock-bar .timer');
    check('mock starts with a timer', true, await page.locator('.mock-bar .timer').textContent());
    await page.waitForSelector('.opt');
    check('first item is the MCQ set', true);
    await page.click('.mock-item:has-text("Prepaid")');
    await page.waitForSelector('.cm-editor');
    check('hints and editorial are hidden in a mock', (await page.locator('[role=tab]:has-text("Editorial")').count()) === 0);
    check('no list navigation inside a mock', (await page.locator('.pnav').count()) === 0);
    await setCode(page, await fetchText(page, 'content/problems/prepaid-wallet-balance/solution.sql'));
    await page.click('button:has-text("Submit")');
    await waitVerdict(page);
    await page.click('.mock-bar button:has-text("Finish")');
    await page.click('dialog[open] button:has-text("Finish")');
    await page.waitForSelector('.score-big');
    const res = await page.locator('.panel .list').first().textContent();
    check('mock result lists the accepted problem', /Accepted/.test(res), res.replace(/\s+/g, ' ').slice(0, 140));
    await snap(page, 'mock-result');
  },
  async 'navigation'(page) {
    const hash = () => page.evaluate(() => location.hash);
    const navText = () => page.locator('.pnav').textContent();
    await page.goto(`${base}/#/sheets/cses`);
    await page.click('.sheet-table a.title-link:has-text("Planets Queries I")');
    await page.waitForSelector('.pnav');
    check('a sheet link keeps the sheet as the list', (await hash()) === '#/p/cses-planets-queries-i?list=sheet:cses', await hash());
    const t = (await navText()).replace(/\s+/g, ' ');
    check('the header names the section and the place in it', /Graph Algorithms/.test(t) && /\b19\b.*\b36\b/.test(t), t);
    await snap(page, 'nav-header');
    await page.click('.pnav-steps a[aria-label^="Next"]');
    await page.waitForFunction(() => location.hash === '#/p/cses-planets-queries-ii?list=sheet:cses');
    check('next opens the following problem of the sheet', true);
    await page.waitForSelector('.cm-editor');
    await page.click('.problem-head h1');
    await page.keyboard.press('[');
    await page.waitForFunction(() => location.hash === '#/p/cses-planets-queries-i?list=sheet:cses');
    check('[ goes back to the previous problem', true);
    await page.waitForSelector('.cm-editor');
    await page.click('.cm-content');
    await page.keyboard.press(']');
    await page.waitForTimeout(300);
    check('] typed in the editor stays in the editor', (await hash()) === '#/p/cses-planets-queries-i?list=sheet:cses', await hash());
    await page.goto(`${base}/#/p/cses-maximum-subarray-sum-ii?list=sheet:cses`);
    await page.waitForSelector('.pnav');
    await page.click('.problem-head h1');
    await page.keyboard.press(']');
    await page.waitForFunction(() => location.hash === '#/p/cses-dice-combinations?list=sheet:cses');
    check('next crosses into the following section', true);
    await page.goto(`${base}/#/p/cses-distinct-routes?list=sheet:cses`);
    await page.waitForSelector('.pnav');
    check('the last built problem has no next', (await page.locator('.pnav-steps button[aria-label="Next problem: none"]').count()) === 1);
    await page.click('.pnav-list');
    await page.waitForSelector('dialog.drawer[open]');
    check('the drawer marks the current problem', /Distinct Routes/.test(await page.locator('dialog.drawer [aria-current="page"]').textContent()));
    await page.click('dialog.drawer summary:has-text("Range Queries")');
    const off = await page.locator('dialog.drawer .dw-row.off').count();
    check('problems not built here are listed with their CSES link', off > 0 && (await page.locator('dialog.drawer .dw-row.off a[href^="https://cses.fi/"]').count()) === off, `${off} rows`);
    await snap(page, 'nav-drawer');
    await page.fill('dialog.drawer input[type=search]', 'dice');
    await page.click('dialog.drawer a.dw-row:has-text("Dice Combinations")');
    await page.waitForFunction(() => location.hash === '#/p/cses-dice-combinations?list=sheet:cses');
    const closed = await page.waitForFunction(() => !document.querySelector('dialog.drawer[open]'), null, { timeout: 3000 }).then(() => true, () => false);
    check('picking from the drawer opens the problem and closes the drawer', closed);
    await page.click('.pnav-steps button[aria-label^="Random"]');
    await page.waitForFunction(() => /^#\/p\/cses-.+\?list=sheet:cses$/.test(location.hash) && location.hash !== '#/p/cses-dice-combinations?list=sheet:cses');
    check('random stays in the list', true, await hash());
    await page.goto(`${base}/#/problems?company=squarepoint`);
    await page.click('a.title-link:has-text("Sum Pairs")');
    await page.waitForSelector('.pnav');
    check('a Problems link keeps the filters as the list', (await hash()) === '#/p/sum-pairs?list=problems&company=squarepoint', await hash());
    const f = (await navText()).replace(/\s+/g, ' ');
    check('the filtered list is named and counted', /Filtered problems/.test(f) && /\b3\b.*\b7\b/.test(f), f);
    await page.click('.pnav-steps a[aria-label^="Next"]');
    await page.waitForFunction(() => location.hash === '#/p/thread-stack?list=problems&company=squarepoint');
    check('next follows the filtered list', true);
    await page.goto(`${base}/#/p/count-nice-subarrays`);
    await page.waitForSelector('.pnav');
    check('a problem opened directly steps through every problem', /All problems/.test(await navText()));
    await page.click('.pnav-list');
    await page.waitForSelector('dialog.drawer[open] [aria-current="page"]');
    await page.keyboard.press(']');
    await page.waitForFunction(() => location.hash === '#/p/campaign-wave-analyzer?list=all' && !document.querySelector('dialog.drawer[open]'));
    check('] in the drawer moves on and closes it', true);
  },
  async 'chrome'(page) {
    await page.goto(`${base}/#/`);
    await page.click('button[aria-label="Theme"]');
    await page.click('.theme-card:has-text("Editorial")');
    check('theme family switches', (await page.evaluate(() => document.documentElement.dataset.family)) === 'editorial');
    await page.click('.seg label:has-text("Dark")');
    check('mode switches to dark', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
    await snap(page, 'editorial-dark-home');
    await page.keyboard.press('Escape');
    await page.keyboard.press('/');
    await page.waitForSelector('dialog.palette-dlg[open]');
    await page.keyboard.type('circular');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/p/circular-defense');
    check('command palette opens a problem', true);
    await page.evaluate(() => localStorage.setItem('arena:theme', JSON.stringify({ family: 'workbench', mode: 'light' })));
  },
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  for (const [name, fn] of Object.entries(FLOWS)) {
    if (only.length && !only.includes(name)) continue;
    const t0 = Date.now();
    try { await fn(page); } catch (e) { check(`${name} completed`, false, String(e.message || e).split('\n')[0]); await snap(page, `${name}-failure`); }
    console.log(`     (${name}: ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
  for (const e of errors) console.log('console: ' + e.split('\n').slice(0, 3).join(' | '));
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(failed ? `${failed} check(s) failed` : `all ${results.length} checks passed`);
  process.exit(failed || errors.length ? 1 : 0);
})();
