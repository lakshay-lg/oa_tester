// Everything the site remembers lives in this browser: small state in localStorage (keys start with
// "arena:"), submissions with their code in IndexedDB. Nothing is sent anywhere.
import { useEffect, useState } from 'htm/preact';

export const PREFIX = 'arena:';

export function load(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}

export function save(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
}

export function remove(key) {
  try { localStorage.removeItem(PREFIX + key); } catch { /* ignore */ }
}

export function keys(prefix = '') {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX + prefix)) out.push(k.slice(PREFIX.length));
    }
  } catch { /* ignore */ }
  return out;
}

/** A persisted object with subscribers. `set` takes a patch object or an updater function. */
export function createStore(key, defaults) {
  let value = { ...defaults, ...(load(key, {}) || {}) };
  const subs = new Set();
  const emit = () => { for (const fn of [...subs]) fn(value); };
  const store = {
    get: () => value,
    set(patch) {
      const next = typeof patch === 'function' ? patch(value) : { ...value, ...patch };
      if (next === value) return;
      value = next;
      save(key, value);
      emit();
    },
    reset() { value = { ...defaults }; remove(key); emit(); },
    reload() { value = { ...defaults, ...(load(key, {}) || {}) }; emit(); },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    key,
  };
  stores.set(PREFIX + key, store);
  return store;
}

const stores = new Map();
// Another tab changed something: refresh the matching store.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key && stores.has(e.key)) stores.get(e.key).reload(); });
}

export function useStore(store) {
  const [v, setV] = useState(store.get());
  useEffect(() => { setV(store.get()); return store.subscribe(setV); }, [store]);
  return v;
}

export const settings = createStore('settings', {
  lang: 'cpp',
  fontSize: 14,
  tabSize: 4,
  vim: false,
  wrap: false,
  autocomplete: true,
  closeBrackets: true,
  stopOnFirstFail: true,
  autoProbe: true,
  preloadEngine: false,
  mcqShortcuts: true,
});

// progress.problems[id] = { status: 'solved'|'attempted', solvedAt, firstSolvedLang, lastLang, opened, hints }
export const progress = createStore('progress', { problems: {}, recent: [] });

// mcqStats[setId + '/' + questionId] = { seen, correct, last: true|false, bookmarked, at }
export const mcqStats = createStore('mcq-stats', { q: {} });

// Sheet items marked done by hand (solved on the original site), keyed by the item's url.
export const sheetProgress = createStore('sheet-progress', { done: {} });

export function toggleSheetDone(url) {
  sheetProgress.set((s) => {
    const done = { ...s.done };
    if (done[url]) delete done[url]; else done[url] = Date.now();
    return { ...s, done };
  });
}

export function markProblem(id, patch) {
  progress.set((p) => {
    const cur = p.problems[id] || {};
    const next = { ...cur, ...patch };
    if (cur.status === 'solved' && patch.status === 'attempted') next.status = 'solved';
    return { ...p, problems: { ...p.problems, [id]: next } };
  });
}

export function touchRecent(entry) {
  progress.set((p) => {
    const recent = [entry, ...(p.recent || []).filter((r) => !(r.type === entry.type && r.id === entry.id))].slice(0, 8);
    return { ...p, recent };
  });
}

export function recordAnswer(key, correct) {
  mcqStats.set((s) => {
    const cur = s.q[key] || { seen: 0, correct: 0 };
    return { ...s, q: { ...s.q, [key]: { ...cur, seen: cur.seen + 1, correct: cur.correct + (correct ? 1 : 0), last: !!correct, at: Date.now() } } };
  });
}

export function toggleBookmark(key) {
  mcqStats.set((s) => {
    const cur = s.q[key] || { seen: 0, correct: 0 };
    return { ...s, q: { ...s.q, [key]: { ...cur, bookmarked: !cur.bookmarked } } };
  });
}

// ---------- drafts ----------
export const draftKey = (problemId, lang) => `draft:${problemId}:${lang}`;
export const loadDraft = (problemId, lang) => load(draftKey(problemId, lang), null);
export const saveDraft = (problemId, lang, code) => save(draftKey(problemId, lang), { code, at: Date.now() });
export const clearDraft = (problemId, lang) => remove(draftKey(problemId, lang));

// ---------- IndexedDB: submissions ----------
let dbp = null;
function db() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      if (!('indexedDB' in self)) { reject(new Error('IndexedDB unavailable')); return; }
      const req = indexedDB.open('oa-arena', 1);
      req.onupgradeneeded = () => {
        const s = req.result.createObjectStore('submissions', { keyPath: 'id', autoIncrement: true });
        s.createIndex('problem', 'problemId');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((e) => { dbp = null; throw e; });
  }
  return dbp;
}

const tx = async (mode, fn) => {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('submissions', mode);
    const out = fn(t.objectStore('submissions'));
    t.oncomplete = () => resolve(out?.result ?? out);
    t.onerror = () => reject(t.error);
  });
};

export async function addSubmission(sub) {
  try { return await tx('readwrite', (s) => s.add({ ...sub, at: Date.now() })); } catch (e) { console.warn(e); return null; }
}

export async function listSubmissions(problemId) {
  try {
    const rows = await tx('readonly', (s) => (problemId ? s.index('problem').getAll(problemId) : s.getAll()));
    return rows.sort((a, b) => b.at - a.at);
  } catch { return []; }
}

export async function clearSubmissions() {
  try { await tx('readwrite', (s) => s.clear()); } catch { /* ignore */ }
}

// ---------- export / import ----------
export async function exportAll() {
  const local = {};
  for (const k of keys()) local[k] = load(k);
  return { app: 'oa-arena', version: 1, exportedAt: new Date().toISOString(), local, submissions: await listSubmissions() };
}

export async function importAll(data) {
  if (!data || data.app !== 'oa-arena' || typeof data.local !== 'object') throw new Error('not an OA Arena export file');
  for (const [k, v] of Object.entries(data.local)) save(k, v);
  if (Array.isArray(data.submissions)) {
    for (const s of data.submissions) { const { id, ...rest } = s; await tx('readwrite', (st) => st.add(rest)).catch(() => {}); }
  }
  for (const s of stores.values()) s.reload();
}

export async function resetAll() {
  for (const k of keys()) if (k !== 'theme') remove(k);
  await clearSubmissions();
  for (const s of stores.values()) s.reload();
}
