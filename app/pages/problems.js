// Problem list with filters kept in the URL (so a filtered view can be bookmarked or shared).
import { html, useMemo, useState } from 'htm/preact';
import { getIndex, companyName } from '../lib/content.js';
import { href, setQuery, navigate } from '../lib/router.js';
import { progress, useStore } from '../lib/store.js';
import { Icon, DiffTag, MODE_LABEL, MODE_SHORT, topicLabel, pad3, useDocumentTitle, useMedia } from '../ui.js';

const STATUS = {
  solved: { mark: '●', cls: 'tone-pass', label: 'Solved' },
  attempted: { mark: '◐', cls: 'tone-accent', label: 'Attempted' },
  new: { mark: '○', cls: 'tone-muted', label: 'Not started' },
};
export const statusOf = (p, prog) => prog.problems[p.id]?.status || 'new';

export function ProblemTable({ problems, empty = 'No problems match these filters.', showCompany = true }) {
  const prog = useStore(progress);
  if (!problems.length) return html`<div class="empty">${empty}</div>`;
  return html`<div class="table-wrap"><table class="table">
    <thead><tr>
      <th scope="col" style="width:28px"><span class="sr-only">Status</span></th>
      <th scope="col">N°</th><th scope="col">Problem</th>
      ${showCompany && html`<th scope="col" class="opt-col">Company</th>`}
      <th scope="col" class="opt-col">Input</th><th scope="col">Level</th>
    </tr></thead>
    <tbody>${problems.map((p) => {
      const st = STATUS[statusOf(p, prog)];
      return html`<tr>
        <td class=${st.cls}><span class="status-dot" aria-hidden="true">${st.mark}</span><span class="sr-only">${st.label}</span></td>
        <td class="num">${pad3(p.number)}</td>
        <td><a class="title-link" href=${href(`/p/${p.id}`)}>${p.title}</a>
          <div class="sub">${p.topics.map(topicLabel).join(' · ')}</div>
          <div class="sub only-narrow">${[p.companies.map((c) => companyName(c, true)).join(', '), MODE_SHORT[p.mode]].filter(Boolean).join(' · ')}</div></td>
        ${showCompany && html`<td class="opt-col">${p.companies.map((c) => companyName(c)).join(', ') || html`<span class="muted">—</span>`}</td>`}
        <td class="num opt-col" title=${MODE_LABEL[p.mode]}>${MODE_SHORT[p.mode]}</td>
        <td><${DiffTag} d=${p.difficulty} short /></td>
      </tr>`;
    })}</tbody>
  </table></div>`;
}

const list = (v) => (v ? String(v).split(',').filter(Boolean) : []);

function FilterGroup({ legend, name, options, selected, onToggle }) {
  return html`<fieldset class="group"><legend class="label">${legend}</legend>
    ${options.map((o) => html`<label class="check"><input type="checkbox" name=${name} checked=${selected.includes(o.value)} onChange=${() => onToggle(o.value)} />
      <span>${o.label}</span><span class="n">${o.count}</span></label>`)}
  </fieldset>`;
}

export function ProblemsPage({ route }) {
  useDocumentTitle('Problems');
  const idx = getIndex();
  const prog = useStore(progress);
  const q = route.query;
  const [search, setSearch] = useState(q.q || '');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const narrow = useMedia('(max-width: 860px)');
  const sel = { company: list(q.company), sheet: list(q.sheet), mode: list(q.mode), difficulty: list(q.difficulty), status: list(q.status), topic: list(q.topic) };
  const toggle = (key) => (v) => { const cur = sel[key]; setQuery({ [key]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(',') }); };
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (p, skip) => (
    (skip === 'company' || !sel.company.length || p.companies.some((c) => sel.company.includes(c)) || (sel.company.includes('none') && !p.companies.length)) &&
    (skip === 'sheet' || !sel.sheet.length || (p.sheets || []).some((x) => sel.sheet.includes(x)) || (sel.sheet.includes('none') && !(p.sheets || []).length)) &&
    (skip === 'mode' || !sel.mode.length || sel.mode.includes(p.mode)) &&
    (skip === 'difficulty' || !sel.difficulty.length || sel.difficulty.includes(p.difficulty)) &&
    (skip === 'status' || !sel.status.length || sel.status.includes(statusOf(p, prog))) &&
    (skip === 'topic' || !sel.topic.length || sel.topic.every((t) => p.topics.includes(t))) &&
    (!words.length || words.every((w) => `${p.title} ${p.id} ${pad3(p.number)} ${p.topics.join(' ')} ${p.companies.map((c) => companyName(c)).join(' ')} ${p.source || ''}`.toLowerCase().includes(w)))
  );
  const shown = useMemo(() => idx.problems.filter((p) => matches(p)), [idx, q, search, prog]);
  const count = (key, val, test) => idx.problems.filter((p) => matches(p, key) && test(p, val)).length;
  const solved = idx.problems.filter((p) => statusOf(p, prog) === 'solved').length;
  const active = Object.values(sel).some((v) => v.length) || words.length > 0;
  const companies = idx.companies.filter((c) => c.problems).map((c) => ({ value: c.id, label: c.name, count: count('company', c.id, (p, v) => p.companies.includes(v)) }));
  if (idx.problems.some((p) => !p.companies.length)) companies.push({ value: 'none', label: 'No company tag', count: count('company', 'none', (p) => !p.companies.length) });
  const sheetOpts = (idx.sheets || []).filter((sh) => sh.built).map((sh) => ({ value: sh.id, label: sh.title, count: count('sheet', sh.id, (p, v) => (p.sheets || []).includes(v)) }));
  if (sheetOpts.length) sheetOpts.push({ value: 'none', label: 'Not in a sheet', count: count('sheet', 'none', (p) => !(p.sheets || []).length) });
  const modes = Object.keys(MODE_LABEL).filter((m) => idx.problems.some((p) => p.mode === m)).map((m) => ({ value: m, label: MODE_LABEL[m], count: count('mode', m, (p, v) => p.mode === v) }));
  const diffs = ['easy', 'medium', 'hard'].filter((d) => idx.problems.some((p) => p.difficulty === d)).map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1), count: count('difficulty', d, (p, v) => p.difficulty === v) }));
  const statuses = Object.entries(STATUS).map(([k, v]) => ({ value: k, label: v.label, count: count('status', k, (p, x) => statusOf(p, prog) === x) }));
  const topics = idx.topics.map((t) => t.id).filter((t) => idx.problems.some((p) => p.topics.includes(t)));
  const random = () => { const pool = shown.filter((p) => statusOf(p, prog) !== 'solved'); const from = pool.length ? pool : shown; if (from.length) navigate(`/p/${from[Math.floor(Math.random() * from.length)].id}`); };

  return html`<div class="browse">
    <aside class=${'panel filters' + (filtersOpen || !narrow ? ' open' : '')} aria-label="Filters">
      <div class="panel-head"><span class="label grow">Filter</span>
        ${active && html`<a class="small" href=${href('/problems')} onClick=${() => setSearch('')}>Clear</a>`}
        <button type="button" class="btn small quiet filters-toggle" aria-expanded=${filtersOpen ? 'true' : 'false'} onClick=${() => setFiltersOpen(!filtersOpen)}>${filtersOpen ? 'Hide' : 'Show'}</button></div>
      <div class="filters-body">
        <${FilterGroup} legend="Company" name="company" options=${companies} selected=${sel.company} onToggle=${toggle('company')} />
        ${sheetOpts.length > 0 && html`<${FilterGroup} legend="Sheet" name="sheet" options=${sheetOpts} selected=${sel.sheet} onToggle=${toggle('sheet')} />`}
        <${FilterGroup} legend="Input style" name="mode" options=${modes} selected=${sel.mode} onToggle=${toggle('mode')} />
        <${FilterGroup} legend="Level" name="difficulty" options=${diffs} selected=${sel.difficulty} onToggle=${toggle('difficulty')} />
        <${FilterGroup} legend="Status" name="status" options=${statuses} selected=${sel.status} onToggle=${toggle('status')} />
        <fieldset class="group"><legend class="label">Topics</legend>
          <div class="chips-filter">${topics.map((t) => html`<button type="button" class="chip" aria-pressed=${sel.topic.includes(t) ? 'true' : 'false'} onClick=${() => toggle('topic')(t)}>${topicLabel(t)}</button>`)}</div>
        </fieldset>
      </div>
    </aside>
    <section class="panel" aria-labelledby="problems-title">
      <div class="panel-head" style="padding:12px 16px">
        <h1 class="display" id="problems-title" style="font-size:24px">Problems</h1>
        <span class="mono muted" aria-live="polite">${shown.length} shown · ${solved} solved</span>
        <div class="row push" style="flex:0 1 360px;flex-wrap:nowrap">
          <label class="search grow"><span class="sr-only">Search problems</span><${Icon} name="search" size=${14} />
            <input type="search" placeholder="Title, topic or company" value=${search}
              onInput=${(e) => { setSearch(e.currentTarget.value); setQuery({ q: e.currentTarget.value }); }} /></label>
          <button type="button" class="icon-btn quiet" onClick=${random} aria-label="Open a random unsolved problem from this list" title="Random unsolved problem"><${Icon} name="shuffle" size=${16} /></button>
        </div>
      </div>
      <${ProblemTable} problems=${shown} />
    </section>
  </div>`;
}
