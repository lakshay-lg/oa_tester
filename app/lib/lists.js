// Problem lists a problem page steps through: a sheet, the Problems page with its filters, a company, a mock OA,
// or every problem by N°. The list rides in the problem's URL (#/p/x?list=sheet:cses), so reloads and bookmarks
// keep it; a problem opened without one uses its sheet, or else every problem.
import { getIndex, problemMeta, mcqMeta, companyMeta, collectionMeta, companyName } from './content.js';
import { href } from './router.js';

export const statusOf = (p, prog) => prog.problems[p.id]?.status || 'new';
const split = (v) => (v ? String(v).split(',').filter(Boolean) : []);
const pad3 = (n) => String(n ?? 0).padStart(3, '0');

// ---------- the Problems page filters ----------
export const FILTER_KEYS = ['company', 'sheet', 'mode', 'difficulty', 'status', 'topic', 'q'];

/** Only the filter keys of a query, without empty values. */
export const filterQuery = (query) => Object.fromEntries(FILTER_KEYS.filter((k) => query[k]).map((k) => [k, query[k]]));

/** The Problems page filters as a predicate; `skip` leaves one filter out (for the counts beside each option). */
export function problemFilter(query, prog) {
  const sel = { company: split(query.company), sheet: split(query.sheet), mode: split(query.mode), difficulty: split(query.difficulty), status: split(query.status), topic: split(query.topic) };
  const words = String(query.q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const test = (p, skip) => (
    (skip === 'company' || !sel.company.length || p.companies.some((c) => sel.company.includes(c)) || (sel.company.includes('none') && !p.companies.length)) &&
    (skip === 'sheet' || !sel.sheet.length || (p.sheets || []).some((x) => sel.sheet.includes(x)) || (sel.sheet.includes('none') && !(p.sheets || []).length)) &&
    (skip === 'mode' || !sel.mode.length || sel.mode.includes(p.mode)) &&
    (skip === 'difficulty' || !sel.difficulty.length || sel.difficulty.includes(p.difficulty)) &&
    (skip === 'status' || !sel.status.length || sel.status.includes(statusOf(p, prog))) &&
    (skip === 'topic' || !sel.topic.length || sel.topic.every((t) => p.topics.includes(t))) &&
    (!words.length || words.every((w) => `${p.title} ${p.id} ${pad3(p.number)} ${p.topics.join(' ')} ${p.companies.map((c) => companyName(c)).join(' ')} ${p.source || ''}`.toLowerCase().includes(w)))
  );
  return Object.assign(test, { sel, words, active: Object.values(sel).some((v) => v.length) || words.length > 0 });
}

// ---------- lists ----------
const problemItem = (p, n = pad3(p.number)) => ({ id: p.id, n, title: p.title, difficulty: p.difficulty });

/**
 * One list: { key, kind, title, page (the list's own page), query (what problem links carry), groups, ids, byNumber }.
 * groups: [{ id, title, items }]; an item is a problem here ({ id, n, title, difficulty }), a sheet problem not built
 * here ({ n, title, url, cses }) or an MCQ set ({ n, title, mcq }). Sheet items keep their entry as `sheetItem`.
 * ids: the problems that can be opened, in list order. byNumber: the list is in N° order, so a problem that is not
 * in it (say, a status filter dropped it after a solve) still has neighbours.
 */
function buildList(kind, ref, query, prog) {
  const idx = getIndex();
  let list = null;
  if (kind === 'sheet') {
    const sh = (idx.sheets || []).find((s) => s.id === ref);
    if (!sh) return null;
    list = {
      kind, title: sh.title, short: sh.short, page: href(`/sheets/${sh.id}`),
      groups: sh.sections.map((sec) => ({
        id: sec.id, title: sec.title,
        items: sec.items.map((it, i) => {
          const n = String(i + 1).padStart(2, '0');
          const p = it.problem ? problemMeta(it.problem) : null;
          return p ? { ...problemItem(p, n), sheetItem: it } : { n, title: it.title, url: it.url, cses: it.cses, sheetItem: it };
        }),
      })),
    };
  } else if (kind === 'problems') {
    const test = problemFilter(query, prog);
    list = {
      kind, title: test.active ? 'Filtered problems' : 'Problems', page: href('/problems', filterQuery(query)), byNumber: true,
      extra: filterQuery(query), groups: [{ id: 'all', title: null, items: idx.problems.filter((p) => test(p)).map((p) => problemItem(p)) }],
    };
  } else if (kind === 'company') {
    const c = companyMeta(ref);
    if (!c) return null;
    list = { kind, title: c.name, page: href(`/c/${c.id}`), byNumber: true, groups: [{ id: 'all', title: null, items: idx.problems.filter((p) => p.companies.includes(c.id)).map((p) => problemItem(p)) }] };
  } else if (kind === 'oa') {
    const col = collectionMeta(ref);
    if (!col) return null;
    list = {
      kind, title: col.title, page: href(`/oa/${col.id}`),
      groups: [{
        id: 'all', title: null,
        items: col.items.map((it, i) => {
          const n = String(i + 1).padStart(2, '0');
          const p = it.type === 'problem' ? problemMeta(it.id) : null;
          return p ? problemItem(p, n) : { n, title: mcqMeta(it.id)?.title || it.id, mcq: it.id };
        }),
      }],
    };
  } else if (kind === 'all') {
    list = { kind, title: 'All problems', page: href('/problems'), byNumber: true, groups: [{ id: 'all', title: null, items: idx.problems.map((p) => problemItem(p)) }] };
  }
  if (!list) return null;
  list.key = ref ? `${kind}:${ref}` : kind;
  list.query = { list: list.key, ...(list.extra || {}) };
  list.ids = list.groups.flatMap((g) => g.items.filter((it) => it.id).map((it) => it.id));
  return list;
}

/** The list for problem `id` given the page's query (?list=…), falling back to the problem's sheet or every problem. */
export function resolveList(query, id, prog) {
  const [kind, ref = ''] = String(query.list || '').split(/:(.*)/s);
  const asked = kind ? buildList(kind, ref, query, prog) : null;
  if (asked && (asked.ids.includes(id) || asked.byNumber)) return asked;
  const sheet = problemMeta(id)?.sheets?.[0];
  return (sheet && buildList('sheet', sheet, {}, prog)) || buildList('all', '', {}, prog);
}

export const problemHref = (list, id) => href(`/p/${id}`, list.query);

/** Where `id` sits in the list: previous, next, and its place in its group (a sheet section) or in the list. */
export function placeIn(list, id) {
  const { ids } = list;
  let i = ids.indexOf(id);
  if (i < 0) {
    // Not in a list ordered by N°: the neighbours are the nearest problems by number.
    const num = problemMeta(id)?.number ?? 0;
    const after = ids.findIndex((x) => (problemMeta(x)?.number ?? 0) > num);
    const next = after < 0 ? null : ids[after];
    const prev = (after < 0 ? ids[ids.length - 1] : ids[after - 1]) || null;
    return { prev, next, pos: null, group: null };
  }
  const group = list.groups.find((g) => g.items.some((it) => it.id === id));
  const inGroup = list.kind === 'sheet' ? group.items.filter((it) => it.id).map((it) => it.id) : ids;
  return { prev: ids[i - 1] || null, next: ids[i + 1] || null, pos: { index: inGroup.indexOf(id), total: inGroup.length }, group };
}

/** A random problem from the list other than `id`, preferring unsolved ones. */
export function randomIn(list, id, prog) {
  const others = list.ids.filter((x) => x !== id);
  const fresh = others.filter((x) => prog.problems[x]?.status !== 'solved');
  const pool = fresh.length ? fresh : others;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}
