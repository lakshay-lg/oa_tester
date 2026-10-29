// Loads site content (content/*). index.json lists everything; per-item files are fetched on demand
// with ?v=<index version> so a new deploy never mixes with stale cached files.
import { parse } from '../../judge/json.js';

const BASE = new URL('../../content/', import.meta.url);
let index = null;
const cache = new Map();

const url = (path) => {
  const u = new URL(path, BASE);
  if (index?.version) u.searchParams.set('v', index.version);
  return u.href;
};

async function fetchText(path, { optional = false } = {}) {
  const r = await fetch(url(path));
  if (!r.ok) {
    if (optional && r.status === 404) return null;
    throw new Error(`could not load content/${path} (HTTP ${r.status})`);
  }
  return r.text();
}

const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e; }));
  return cache.get(key);
};

export async function loadIndex() {
  const r = await fetch(new URL('index.json', BASE), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`could not load content/index.json (HTTP ${r.status})`);
  index = await r.json();
  return index;
}

export const getIndex = () => index;
export const problemMeta = (id) => index?.problems.find((p) => p.id === id) || null;
export const mcqMeta = (id) => index?.mcq.find((s) => s.id === id) || null;
export const collectionMeta = (id) => index?.collections.find((c) => c.id === id) || null;
export const companyMeta = (id) => index?.companies.find((c) => c.id === id) || null;
export const companyName = (id, short = false) => { const c = companyMeta(id); return c ? (short ? c.short : c.name) : id; };

/** Everything the workspace needs for one problem. Reference solutions load lazily via `reference`. */
export function loadProblem(id) {
  return once(`problem:${id}`, async () => {
    const dir = `problems/${id}/`;
    const [metaText, statement, editorial, suiteText] = await Promise.all([
      fetchText(dir + 'problem.json'), fetchText(dir + 'statement.md'),
      hasFile(id, 'editorial.md') ? fetchText(dir + 'editorial.md', { optional: true }) : null, fetchText(dir + 'tests.json'),
    ]);
    const meta = parse(metaText);
    return {
      id, meta, statement, editorial, suiteText, suite: parse(suiteText),
      genUrl: url(dir + 'gen.js'),
      checkerUrl: meta.checker?.type === 'custom' ? url(dir + 'checker.js') : null,
    };
  });
}

/** Optional files are listed in index.json, so missing ones are never requested. */
const hasFile = (id, name) => { const f = problemMeta(id)?.files; return f ? f.includes(name) : true; };

const REF_FILES = { cpp: 'solution.cpp', python: 'solution.py', sql: 'solution.sql' };
const STARTER_FILES = { cpp: 'starter.cpp', python: 'starter.py', sql: 'starter.sql' };

export const loadReference = (id, lang) => once(`ref:${id}:${lang}`, () => fetchText(`problems/${id}/${REF_FILES[lang]}`, { optional: true }));
export const loadStarterFile = (id, lang) => once(`starter:${id}:${lang}`, async () => (hasFile(id, STARTER_FILES[lang]) ? fetchText(`problems/${id}/${STARTER_FILES[lang]}`, { optional: true }) : null));

export const loadMcqSet = (id) => once(`mcq:${id}`, async () => parse(await fetchText(`mcq/${id}.json`)));
export const loadCollection = (id) => once(`col:${id}`, async () => parse(await fetchText(`collections/${id}.json`)));
export const loadAllMcq = () => Promise.all((index?.mcq || []).map((s) => loadMcqSet(s.id)));
