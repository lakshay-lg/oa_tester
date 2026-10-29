// Usage: node tests/e2e/run-engine.cjs <baseUrl>   (expects `node tools/arena.mjs serve` running)
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8090';
const filter = process.argv[3] || '';
const cases = require('./engine-cases.cjs').filter((c) => c.name.includes(filter));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error]', m.text().slice(0, 500)); });
  await page.goto(base + '/tests/e2e/engine.html');
  await page.waitForFunction(() => window.__ready === true);
  let failures = 0;
  for (const c of cases) {
    const r = await page.evaluate(async (c) => window.runCase(c.id, c.lang, c.code ?? null, c.kind || 'submit'), c);
    const ok = c.expect ? c.expect.includes(r.verdict) : true;
    if (!ok) failures++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${c.name}: ${JSON.stringify(r)}`);
  }
  await browser.close();
  console.log(failures ? `${failures} case(s) failed` : 'all engine cases passed');
  process.exit(failures ? 1 : 0);
})();
