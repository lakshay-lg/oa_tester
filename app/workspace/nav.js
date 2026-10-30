// Problem-page navigation: the list button (the whole list in a drawer), previous / next, a random pick and the
// [ / ] shortcuts. The page's ?list=… picks the list (see lib/lists.js).
import { html, useEffect, useMemo, useRef, useState } from 'htm/preact';
import { getIndex, problemMeta, companyName } from '../lib/content.js';
import { href, navigate } from '../lib/router.js';
import { progress, sheetProgress, useStore } from '../lib/store.js';
import { resolveList, placeIn, problemHref, randomIn, statusOf } from '../lib/lists.js';
import { itemState, isDone, STATE as SHEET_STATE } from '../pages/sheets.js';
import { STATUS } from '../pages/problems.js';
import { Icon, DiffTag, Bar, isTyping, MODE_LABEL, DIFF_LABEL, topicLabel } from '../ui.js';

const KIND_LABEL = { sheet: 'Sheet', problems: 'Problem list', company: 'Company', oa: 'Mock OA', all: 'Problem list' };
const PAGE_LABEL = { sheet: 'Open the sheet', problems: 'Open in Problems', company: 'Company page', oa: 'Mock OA page', all: 'Open in Problems' };

/** The Problems page filters behind a filtered list, in words: "Squarepoint · Hard · “pairs”". */
function describeFilters(f = {}) {
  const each = (v, name) => String(v || '').split(',').filter(Boolean).map(name);
  const sheetTitle = (id) => (id === 'none' ? 'not in a sheet' : (getIndex().sheets || []).find((s) => s.id === id)?.title || id);
  const STATUS_WORD = { solved: 'solved', attempted: 'attempted', new: 'not started' };
  return [
    ...each(f.company, (c) => (c === 'none' ? 'no company tag' : companyName(c))), ...each(f.sheet, sheetTitle),
    ...each(f.mode, (m) => MODE_LABEL[m] || m), ...each(f.difficulty, (d) => DIFF_LABEL[d] || d), ...each(f.status, (s) => STATUS_WORD[s] || s),
    ...each(f.topic, topicLabel), ...(f.q ? [`“${f.q}”`] : []),
  ].join(' · ');
}

/** The list problem `id` is browsed in, with its neighbours; also binds [ and ]. Null when `enabled` is false (mock OAs). */
export function useProblemNav(id, query, enabled = true) {
  const prog = useStore(progress);
  const queryKey = JSON.stringify(query || {});
  const nav = useMemo(() => {
    if (!enabled || !problemMeta(id)) return null;
    const list = resolveList(query || {}, id, prog);
    const place = placeIn(list, id);
    const link = (pid) => pid && { id: pid, title: problemMeta(pid)?.title || pid, href: problemHref(list, pid) };
    // A sheet's label is "CSES · Graph Algorithms"; narrow screens drop the "CSES · " part.
    const [pre, main] = list.kind === 'sheet' ? [`${list.short} · `, place.group?.title || list.title] : ['', list.title];
    return { list, id, pos: place.pos, group: place.group, prev: link(place.prev), next: link(place.next), pre, main };
  }, [enabled, id, queryKey, prog]);

  useEffect(() => {
    if (!nav) return;
    const onKey = (e) => {
      // AltGr (Ctrl+Alt on Windows) types [ and ] on some layouts, so only a lone Ctrl or Alt rules the key out.
      if ((e.key !== '[' && e.key !== ']') || e.repeat || e.metaKey || e.ctrlKey !== e.altKey) return;
      // They also work in the list drawer (outside its search box), but not over other dialogs.
      const dialog = document.querySelector('dialog[open]');
      if (isTyping(document.activeElement) || (dialog && !dialog.classList.contains('drawer'))) return;
      const to = e.key === '[' ? nav.prev : nav.next;
      if (!to) return;
      e.preventDefault();
      dialog?.close();
      navigate(to.href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav]);
  return nav;
}

function Step({ to, dir, label, shortcut }) {
  if (!to) return html`<button type="button" class="icon-btn quiet small" disabled aria-label=${`${label} problem: none`}><${Icon} name=${dir} size=${14} /></button>`;
  return html`<a class="icon-btn quiet small" href=${to.href} aria-label=${`${label} problem: ${to.title}`} title=${`${label}: ${to.title} (${shortcut})`}
    aria-keyshortcuts=${shortcut}><${Icon} name=${dir} size=${14} /></a>`;
}

/** The row above the problem title: list button, previous, position, next, random. */
export function ProblemNav({ nav }) {
  const [open, setOpen] = useState(false);
  const { list, pos, prev, next } = nav;
  const others = list.ids.some((x) => x !== nav.id);
  const shuffle = () => {
    const pick = randomIn(list, nav.id, progress.get());
    if (pick) navigate(problemHref(list, pick));
  };
  return html`<div class="pnav">
    <button type="button" class="pnav-list" aria-haspopup="dialog" aria-expanded=${open ? 'true' : 'false'} onClick=${() => setOpen(true)} title=${`Show the list: ${list.title}`}>
      <${Icon} name="list" size=${15} /><span class="pnav-label">${nav.pre && html`<span class="pnav-pre">${nav.pre}</span>`}${nav.main}</span>
    </button>
    <div class="pnav-steps">
      <${Step} to=${prev} dir="left" label="Previous" shortcut="[" />
      ${pos && html`<span class="pnav-pos"><span class="sr-only">Problem </span>${pos.index + 1}<span class="pnav-sep" aria-hidden="true">/</span><span class="sr-only"> of </span>${pos.total}</span>`}
      <${Step} to=${next} dir="right" label="Next" shortcut="]" />
      <button type="button" class="icon-btn quiet small" onClick=${shuffle} disabled=${!others}
        aria-label="Random unsolved problem from this list" title="Random unsolved problem from this list"><${Icon} name="shuffle" size=${15} /></button>
    </div>
    <${ListDrawer} open=${open} onClose=${() => setOpen(false)} nav=${nav} />
  </div>`;
}

function Row({ it, list, current, state, onPick }) {
  const dot = state && html`<span class=${'status-dot ' + state.cls} aria-hidden="true">${state.mark}</span><span class="sr-only">${state.label}: </span>`;
  if (it.id) {
    return html`<li><a class="dw-row" href=${problemHref(list, it.id)} aria-current=${current ? 'page' : null} onClick=${onPick}>
      ${dot}<span class="dw-n">${it.n}</span><span class="dw-t">${it.title}</span><${DiffTag} d=${it.difficulty} short /></a></li>`;
  }
  if (it.mcq) {
    return html`<li><a class="dw-row" href=${href(`/mcq/${it.mcq}`)} onClick=${onPick}>
      <span class="status-dot tone-muted" aria-hidden="true">·</span><span class="dw-n">${it.n}</span><span class="dw-t">${it.title}</span><span class="tag">MCQ</span></a></li>`;
  }
  // A sheet problem not built here: shown for the full picture, linked to its original page.
  return html`<li><div class="dw-row off">
    ${dot}<span class="dw-n">${it.n}</span><span class="dw-t">${it.title}<span class="sr-only"> (not on this site yet)</span></span>
    <a class="ext-link" href=${it.url} target="_blank" rel="noopener noreferrer">${it.cses ? `CSES ${it.cses}` : 'Original'}<${Icon} name="external" size=${11} /><span class="sr-only"> (opens in a new tab)</span></a>
  </div></li>`;
}

/** The list in a modal drawer from the left: sections (for sheets), status, the current problem marked. */
function ListDrawer({ open, onClose, nav }) {
  const dlg = useRef();
  const [q, setQ] = useState('');
  const [openGroups, setOpenGroups] = useState({});
  const prog = useStore(progress);
  const marks = useStore(sheetProgress);
  const { list } = nav;
  const sheet = list.kind === 'sheet';

  useEffect(() => {
    const d = dlg.current;
    if (open && !d.open) {
      setQ('');
      setOpenGroups({});
      d.showModal();
      requestAnimationFrame(() => {
        const cur = d.querySelector('[aria-current="page"]');
        cur?.scrollIntoView({ block: 'center' });
        cur?.focus({ preventScroll: true });
      });
    }
    if (!open && d.open) d.close();
  }, [open]);

  const stateOf = (it) => (sheet ? SHEET_STATE[itemState(it.sheetItem, prog, marks)] : it.id ? STATUS[statusOf({ id: it.id }, prog)] : null);
  const all = list.groups.flatMap((g) => g.items);
  const done = sheet ? all.filter((it) => isDone(itemState(it.sheetItem, prog, marks))).length : list.ids.filter((x) => statusOf({ id: x }, prog) === 'solved').length;
  const total = sheet ? all.length : list.ids.length;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const keep = (it) => !words.length || words.every((w) => `${it.title} ${it.n} ${it.cses || ''}`.toLowerCase().includes(w));
  const isOpen = (g) => words.length > 0 || (openGroups[g.id] ?? g === nav.group);
  // Close before the link navigates, so the modal never outlives its page.
  const pick = () => { dlg.current?.close(); onClose(); };
  const rows = (items) => html`<ol class="dw-list">${items.map((it) => html`<${Row} it=${it} list=${list} current=${it.id === nav.id} state=${stateOf(it)} onPick=${pick} />`)}</ol>`;

  return html`<dialog ref=${dlg} class="dlg drawer" aria-labelledby="dw-title" onCancel=${(e) => { e.preventDefault(); onClose(); }}
      onClose=${() => open && onClose()} onClick=${(e) => { if (e.target === dlg.current) onClose(); }}>
    ${open && html`
      <div class="dw-head">
        <div class="grow" style="min-width:0"><div class="label">${KIND_LABEL[list.kind]}</div><h2 class="display" id="dw-title">${list.title}</h2>
          ${list.kind === 'problems' && list.extra && Object.keys(list.extra).length > 0 && html`<p class="small muted dw-desc">${describeFilters(list.extra)}</p>`}</div>
        <button type="button" class="icon-btn quiet small" onClick=${onClose} aria-label="Close the list"><${Icon} name="x" size=${14} /></button>
      </div>
      <div class="dw-meta">
        <${Bar} value=${total ? done / total : 0} tone="pass" label=${`${done} of ${total} ${sheet ? 'done' : 'solved'}`} />
        <div class="row between small"><span class="muted">${done} of ${total} ${sheet ? `done · ${list.ids.length} on this site` : 'solved'}</span>
          <a href=${list.page} onClick=${pick}>${PAGE_LABEL[list.kind]}</a></div>
        <label class="search"><span class="sr-only">Filter this list</span><${Icon} name="search" size=${14} />
          <input type="search" value=${q} onInput=${(e) => setQ(e.currentTarget.value)} placeholder=${sheet ? 'Problem name or CSES number' : 'Problem name or number'} /></label>
      </div>
      <div class="dw-body">
        ${list.groups.map((g) => {
          const items = g.items.filter(keep);
          if (!items.length && (words.length || !g.title)) return null;
          if (!g.title) return rows(items);
          const gDone = g.items.filter((it) => isDone(itemState(it.sheetItem, prog, marks))).length;
          return html`<details class="dw-group" open=${isOpen(g)} onToggle=${(e) => { if (!words.length) setOpenGroups((s) => ({ ...s, [g.id]: e.currentTarget.open })); }}>
            <summary><span class="dw-caret" aria-hidden="true"><${Icon} name="right" size=${12} /></span><span class="dw-gt">${g.title}</span>
              <span class="dw-gc">${gDone} / ${g.items.length}</span></summary>
            ${rows(items)}
          </details>`;
        })}
        ${words.length > 0 && !all.some(keep) && html`<p class="empty small">Nothing matches “${q}”.</p>`}
        ${!all.length && html`<p class="empty small">This list is empty right now.</p>`}
      </div>
      <div class="dw-foot"><span><span class="kbd">[</span> <span class="kbd">]</span> previous / next problem</span><span><span class="kbd">Esc</span> close</span></div>`}
  </dialog>`;
}
