// Turns a problem's tests.json into a flat list of runnable tests.
// Static cases are written by hand; generated entries call a function from the problem's gen.js
// with a seeded RNG, so inputs are identical wherever they are generated.
import { stringify } from './json.js';
import { createRng } from './rng.js';

export const KIND_ORDER = ['example', 'edge', 'random', 'stress', 'scaling', 'custom'];

/** Text sent to the program's stdin for one test. */
export function encodeInput(problem, input) {
  if (problem.mode === 'stdio') return typeof input === 'string' ? input : String(input);
  if (problem.mode === 'design') return stringify([input.ops, input.args]);
  return stringify(problem.signature.params.map((p) => input[p.name]));
}

export function rngFor(problem, entryId, seed) {
  return createRng(`${problem.id}:${entryId}:${seed}`);
}

function expectedOf(entry, j) {
  if (entry.expected && entry.expected[j] !== undefined) return { value: entry.expected[j] };
  if (entry.expectedHash && entry.expectedHash[j]) return { hash: entry.expectedHash[j], preview: entry.expectedPreview?.[j] ?? null };
  return null;
}

function generate(problem, gen, entry, seed, params) {
  const fn = gen && gen[entry.generator];
  if (typeof fn !== 'function') throw new Error(`tests.json: generator "${entry.generator}" is not exported by gen.js`);
  return fn(rngFor(problem, entry.id, seed), { ...params });
}

/**
 * @returns {Array<{id, kind, title, input, expected, explanation?, note?, hidden, generated?}>}
 */
export function expandTests(problem, suite, gen = null) {
  const out = [];
  for (const c of suite.cases || []) {
    const kind = c.kind || 'edge';
    out.push({
      id: c.id, kind, title: c.title || c.id, input: c.input,
      expected: c.output !== undefined ? { value: c.output } : null,
      explanation: c.explanation, note: c.note, hidden: kind !== 'example', brute: c.brute,
    });
  }
  for (const g of suite.generated || []) {
    const seeds = g.seeds || [1];
    seeds.forEach((seed, j) => {
      out.push({
        id: seeds.length > 1 ? `${g.id}-${j + 1}` : g.id,
        kind: g.kind || 'random',
        title: seeds.length > 1 ? `${g.title || g.id} #${j + 1}` : (g.title || g.id),
        note: g.note,
        get input() { const v = generate(problem, gen, g, seed, g.params || {}); Object.defineProperty(this, 'input', { value: v, enumerable: true }); return v; },
        expected: expectedOf(g, j), hidden: true, generated: true, entry: g.id, index: j, brute: g.brute,
      });
    });
  }
  return out;
}

/** Inputs for the scaling probe: one generated test per size. */
export function expandScaling(problem, suite, gen = null) {
  const s = suite.scaling;
  if (!s) return [];
  const sizeParam = s.sizeParam || 'n';
  return s.sizes.map((size, j) => ({
    id: `scale-${size}`, kind: 'scaling', title: `${sizeParam} = ${size.toLocaleString('en-US')}`, size,
    get input() { const v = generate(problem, gen, { ...s, id: 'scaling' }, s.seed ?? 1, { ...(s.params || {}), [sizeParam]: size }); Object.defineProperty(this, 'input', { value: v, enumerable: true }); return v; },
    expected: expectedOf(s, j), hidden: true, generated: true, entry: 'scaling', index: j,
  }));
}

export const sortTests = (tests) => tests.slice().sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
