// Expands a problem's tests (running its gen.js) off the main thread and encodes each input as the
// exact stdin text the engines consume, plus a short preview for the UI.
import { parse, stringify } from '../judge/json.js';
import { expandTests, expandScaling, encodeInput } from '../judge/tests.js';
import { previewInput } from '../judge/display.js';

const genCache = new Map();

async function loadGen(url) {
  if (!url) return null;
  if (!genCache.has(url)) genCache.set(url, import(url));
  return genCache.get(url);
}

self.onmessage = async (e) => {
  const { id, problem, suiteText, genUrl, which = 'all', only = null } = e.data;
  try {
    const suite = parse(suiteText);
    const gen = await loadGen(genUrl);
    let tests = which === 'scaling' ? expandScaling(problem, suite, gen) : expandTests(problem, suite, gen);
    if (which === 'examples') tests = tests.filter((t) => t.kind === 'example');
    if (only) tests = tests.filter((t) => only.includes(t.id));
    const out = tests.map((t) => {
      const stdin = problem.type === 'sql' ? null : encodeInput(problem, t.input);
      return {
        id: t.id, kind: t.kind, title: t.title, note: t.note || null, explanation: t.explanation || null, size: t.size ?? null,
        stdin, data: problem.type === 'sql' ? t.input : null,
        preview: previewInput(problem, t.input),
        expectedText: t.expected && t.expected.value !== undefined ? (typeof t.expected.value === 'string' ? t.expected.value : stringify(t.expected.value)) : null,
        expectedHash: t.expected?.hash || null, expectedPreview: t.expected?.preview || null,
        inputBytes: stdin ? stdin.length : 0,
      };
    });
    self.postMessage({ id, ok: true, tests: out });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.stack || err) });
  }
};
