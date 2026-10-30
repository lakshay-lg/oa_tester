// Problem sheets (CSES, and later Blind 75, Striver's...): curated lists where each problem links to its
// original page and, once built here, to the in-browser judge.
import { html, useEffect, useState } from 'htm/preact';
import { getIndex } from '../lib/content.js';
import { href, setQuery } from '../lib/router.js';
import { progress, sheetProgress, toggleSheetDone, useStore, load, save } from '../lib/store.js';
import { Bar, Icon, Seg, useDocumentTitle } from '../ui.js';

const sheetMeta = (id) => getIndex().sheets?.find((s) => s.id === id) || null;
const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; } };

/** done: solved on this site, or ticked by hand after solving it on the original site. */
export function itemState(it, prog, marks) {
  const here = it.problem ? prog.problems[it.problem]?.status : null;
  if (here === 'solved') return 'solved';
  if (marks.done[it.url]) return 'done';
  if (here === 'attempted') return 'attempted';
  return 'todo';
}
export const isDone = (state) => state === 'solved' || state === 'done';

export function sheetCounts(sheet, prog, marks) {
  let done = 0, total = 0;
  for (const sec of sheet.sections) for (const it of sec.items) { total++; if (isDone(itemState(it, prog, marks))) done++; }
  return { done, total };
}

export function SheetsPage() {
  useDocumentTitle('Sheets');
  const sheets = getIndex().sheets || [];
  const prog = useStore(progress);
  const marks = useStore(sheetProgress);
  return html`<div class="stack loose">
    <div class="stack tight">
      <h1 class="display">Sheets</h1>
      <p class="lede">Curated problem lists. Every problem links to its original page; the ones built here also run on the in-browser judge with hidden tests, and export as a file you can submit there.</p>
    </div>
    ${sheets.length ? html`<div class="cards">${sheets.map((sh) => {
      const c = sheetCounts(sh, prog, marks);
      return html`<article class="panel" style="display:flex;flex-direction:column">
        <div class="panel-head"><span class="label grow">${sh.url ? hostOf(sh.url) : 'Sheet'}</span><span class="label">${sh.count} problems</span></div>
        <div class="panel-body stack tight" style="flex:1">
          <h2 class="display"><a href=${href(`/sheets/${sh.id}`)} style="color:inherit;text-decoration:none">${sh.title}</a></h2>
          ${sh.description && html`<p class="small muted" style="margin:0">${sh.description}</p>`}
          <p class="small" style="margin:0">${sh.sections.length} sections · ${sh.built} on this site</p>
          <${Bar} value=${c.total ? c.done / c.total : 0} tone="pass" label=${`${c.done} of ${c.total} done`} />
          <span class="small muted">${c.done} of ${c.total} done</span>
        </div>
        <div class="panel-foot"><a class="btn primary" href=${href(`/sheets/${sh.id}`)}>Open</a></div>
      </article>`;
    })}</div>` : html`<div class="panel"><div class="empty">No sheets yet.</div></div>`}
  </div>`;
}

export const STATE = {
  solved: { mark: '●', cls: 'tone-pass', label: 'Solved here' },
  done: { mark: '✓', cls: 'tone-pass', label: 'Marked done' },
  attempted: { mark: '◐', cls: 'tone-accent', label: 'Attempted here' },
  todo: { mark: '○', cls: 'tone-muted', label: 'Not done' },
};

function SectionPanel({ sheetId, sec, items, prog, marks, open, onToggle }) {
  const done = sec.items.filter((it) => isDone(itemState(it, prog, marks))).length;
  return html`<details class="panel sheet-section" open=${open} onToggle=${(e) => onToggle(sec.id, e.currentTarget.open)} id=${`sec-${sec.id}`}>
    <summary class="panel-head sheet-summary">
      <span class="sheet-caret" aria-hidden="true"><${Icon} name="right" size=${12} /></span>
      <h2 class="display grow" style="font-size:18px">${sec.title}</h2>
      <span class="mono muted small">${done} / ${sec.items.length} done${sec.built ? ` · ${sec.built} here` : ''}</span>
      <span class="sheet-bar"><${Bar} value=${sec.items.length ? done / sec.items.length : 0} tone="pass" label=${`${sec.title}: ${done} of ${sec.items.length} done`} /></span>
    </summary>
    ${items.length ? html`<div class="table-wrap"><table class="table sheet-table">
      <thead><tr><th scope="col" style="width:28px"><span class="sr-only">Status</span></th><th scope="col">#</th><th scope="col">Problem</th>
        <th scope="col" class="opt-col">Here</th><th scope="col">Original</th><th scope="col" style="text-align:right">Done</th></tr></thead>
      <tbody>${items.map(({ it, n }) => {
        const st = STATE[itemState(it, prog, marks)];
        return html`<tr>
          <td class=${st.cls}><span class="status-dot" aria-hidden="true">${st.mark}</span><span class="sr-only">${st.label}</span></td>
          <td class="num">${String(n).padStart(2, '0')}</td>
          <td>${it.problem ? html`<a class="title-link" href=${href(`/p/${it.problem}`, { list: `sheet:${sheetId}` })}>${it.title}</a>` : html`<span>${it.title}</span>`}
            <div class="sub only-narrow">${it.problem ? html`<a href=${href(`/p/${it.problem}`, { list: `sheet:${sheetId}` })}>solve here</a>` : 'not on this site yet'}</div></td>
          <td class="opt-col">${it.problem ? html`<a class="btn small" href=${href(`/p/${it.problem}`, { list: `sheet:${sheetId}` })}>Solve here</a>` : html`<span class="small muted">not yet</span>`}</td>
          <td><a class="ext-link" href=${it.url} target="_blank" rel="noopener noreferrer">${it.cses ? `CSES ${it.cses}` : hostOf(it.url)}<${Icon} name="external" size=${12} /><span class="sr-only"> (opens in a new tab)</span></a></td>
          <td style="text-align:right"><label class="check" style="justify-content:flex-end;min-height:28px">
            <input type="checkbox" checked=${!!marks.done[it.url] || st === STATE.solved} disabled=${st === STATE.solved}
              onChange=${() => toggleSheetDone(it.url)} /><span class="sr-only">${it.title} done</span></label></td>
        </tr>`;
      })}</tbody>
    </table></div>` : html`<div class="empty small">No problems match in this section.</div>`}
  </details>`;
}

export function SheetPage({ id, route }) {
  const sheet = sheetMeta(id);
  useDocumentTitle(sheet?.title || 'Sheet');
  const prog = useStore(progress);
  const marks = useStore(sheetProgress);
  const [q, setQ] = useState(route?.query?.q || '');
  const [show, setShow] = useState(route?.query?.show || 'all');
  const [openState, setOpenState] = useState(() => load(`sheet-open:${id}`, {}) || {});
  // "Jump to" can link here with ?q=<title> while the page is already open.
  useEffect(() => { if ((route?.query?.q || '') !== q) setQ(route?.query?.q || ''); }, [route?.query?.q]);
  if (!sheet) return html`<div class="panel"><div class="empty"><h1 class="display">Unknown sheet</h1><a href="#/sheets">All sheets</a></div></div>`;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const keep = (it) => (!words.length || words.every((w) => it.title.toLowerCase().includes(w) || String(it.cses || '').includes(w)))
    && (show === 'all' || (show === 'todo' && !isDone(itemState(it, prog, marks))) || (show === 'here' && it.problem));
  const filtering = words.length > 0 || show !== 'all';
  const c = sheetCounts(sheet, prog, marks);
  const onToggle = (secId, open) => { const next = { ...openState, [secId]: open }; setOpenState(next); save(`sheet-open:${id}`, next); };
  const setAll = (open) => { const next = Object.fromEntries(sheet.sections.map((s) => [s.id, open])); setOpenState(next); save(`sheet-open:${id}`, next); };
  return html`<div class="stack loose">
    <div class="stack tight">
      <a href="#/sheets" class="small">← All sheets</a>
      <h1 class="display">${sheet.title}</h1>
      ${sheet.description && html`<p class="lede">${sheet.description}</p>`}
      ${sheet.url && html`<p class="small" style="margin:0"><a href=${sheet.url} target="_blank" rel="noopener noreferrer">${hostOf(sheet.url)} <${Icon} name="external" size=${12} /></a></p>`}
    </div>
    <section class="panel">
      <div class="panel-body stack">
        <div class="metrics">
          <div class="metric"><div class="label">Done</div><div class="value">${c.done} / ${c.total}</div><div class="sub">solved here or ticked</div></div>
          <div class="metric"><div class="label">On this site</div><div class="value">${sheet.built} / ${sheet.count}</div><div class="sub">with hidden tests</div></div>
          <div class="metric"><div class="label">Sections</div><div class="value">${sheet.sections.length}</div><div class="sub">${sheet.sections.filter((s) => s.items.every((it) => isDone(itemState(it, prog, marks)))).length} complete</div></div>
        </div>
        <${Bar} value=${c.total ? c.done / c.total : 0} tone="pass" label=${`${c.done} of ${c.total} done`} />
        <div class="row" style="gap:10px 16px">
          <label class="search grow" style="max-width:360px"><span class="sr-only">Search this sheet</span><${Icon} name="search" size=${14} />
            <input type="search" placeholder="Problem name or CSES number" value=${q} onInput=${(e) => { setQ(e.currentTarget.value); setQuery({ q: e.currentTarget.value }); }} /></label>
          <${Seg} name="sheet-show" label="Show" value=${show} onChange=${(v) => { setShow(v); setQuery({ show: v === 'all' ? '' : v }); }}
            options=${[{ value: 'all', label: 'All' }, { value: 'todo', label: 'To do' }, { value: 'here', label: 'On this site' }]} />
          <span class="push row">
            <button type="button" class="btn small quiet" onClick=${() => setAll(true)}>Expand all</button>
            <button type="button" class="btn small quiet" onClick=${() => setAll(false)}>Collapse all</button>
          </span>
        </div>
        <p class="small muted" style="margin:0">Tick <strong>Done</strong> after an accepted submission on the original site. Problems solved here are ticked automatically. Progress stays in this browser.</p>
      </div>
    </section>
    ${sheet.sections.map((sec) => {
      const items = sec.items.map((it, i) => ({ it, n: i + 1 })).filter(({ it }) => keep(it));
      if (filtering && !items.length) return null;
      return html`<${SectionPanel} key=${sec.id} sheetId=${id} sec=${sec} items=${items} prog=${prog} marks=${marks}
        open=${filtering ? true : openState[sec.id] ?? true} onToggle=${filtering ? () => {} : onToggle} />`;
    })}
    ${filtering && !sheet.sections.some((sec) => sec.items.some(keep)) && html`<div class="panel"><div class="empty">Nothing matches.</div></div>`}
  </div>`;
}
