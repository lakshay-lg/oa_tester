// Opens every page of the site in headless Chromium, fails on console errors, optionally saves screenshots.
//   node tests/e2e/ui-smoke.cjs http://127.0.0.1:8090 [screenshot-dir] [--themes] [--phone]
const { chromium } = require('playwright');

const base = process.argv[2] || 'http://127.0.0.1:8090';
const shots = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : null;
const allThemes = process.argv.includes('--themes');
const phone = process.argv.includes('--phone');

const ROUTES = [
  '#/', '#/problems', '#/problems?company=inmobi', '#/p/sum-pairs', '#/p/count-nice-subarrays', '#/p/prepaid-wallet-balance', '#/p/cses-planets-queries-i?list=sheet:cses',
  '#/sheets', '#/mcq', '#/mcq/amex-dsa-2026-10-27', '#/mcq/amex-dsa-2026-10-27/practice', '#/companies', '#/c/squarepoint',
  '#/oa', '#/oa/inmobi-oa-iit-bhu', '#/oa/inmobi-oa-iit-bhu/run', '#/add', '#/settings', '#/nowhere',
];
const THEMES = allThemes
  ? ['workbench', 'editorial', 'console'].flatMap((family) => ['light', 'dark'].map((mode) => ({ family, mode })))
  : [{ family: 'workbench', mode: 'light' }];

(async () => {
  const browser = await chromium.launch();
  let failures = 0;
  for (const theme of THEMES) {
    const ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript((t) => { try { localStorage.setItem('arena:theme', JSON.stringify(t)); } catch (e) {} }, theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e.stack || e)));
    for (const r of ROUTES) {
      errors.length = 0;
      await page.goto(`${base}/${r}`, { waitUntil: 'load' });
      await page.waitForTimeout(r.startsWith('#/p/') ? 1500 : 600);
      const horizontal = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const status = errors.length ? 'ERR' : horizontal > 1 ? 'SCROLL' : 'ok';
      if (status !== 'ok') failures++;
      console.log(`${status.padEnd(6)} ${theme.family}/${theme.mode} ${r}${horizontal > 1 ? ` (page scrolls sideways by ${horizontal}px)` : ''}`);
      for (const e of errors) console.log('       ' + e.split('\n').slice(0, 4).join('\n       '));
      if (shots) {
        const name = `${theme.family}-${theme.mode}${phone ? '-phone' : ''}-${r.replace(/[#/?=&]+/g, '_').replace(/^_|_$/g, '') || 'home'}.png`;
        await page.screenshot({ path: `${shots}/${name}`, fullPage: !r.startsWith('#/p/') });
      }
    }
    await ctx.close();
  }
  await browser.close();
  console.log(failures ? `${failures} problem(s)` : 'all pages clean');
  process.exit(failures ? 1 : 0);
})();
