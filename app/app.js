// App shell: top bar, theme picker, command palette, routes.
import { html, useEffect, useMemo, useRef, useState } from 'htm/preact';
import { useRoute, navigate, href } from './lib/router.js';
import { getIndex, companyName } from './lib/content.js';
import { FAMILIES, MODES, useTheme, setTheme } from './lib/theme.js';
import { progress } from './lib/store.js';
import { Icon, Popover, Toasts, ConfirmHost, Seg, pad3, MODE_LABEL } from './ui.js';
import { HomePage } from './pages/home.js';
import { ProblemsPage } from './pages/problems.js';
import { McqHome, McqSetPage, McqRunPage, QuizRunPage } from './pages/mcq.js';
import { CompaniesPage, CompanyPage } from './pages/companies.js';
import { MockListPage, CollectionPage } from './pages/mock.js';
import { SheetsPage, SheetPage } from './pages/sheets.js';
import { AddContentPage } from './pages/add.js';
import { SettingsPage } from './pages/settings.js';

// The problem workspace and the mock runner load CodeMirror and the judge; fetch them on first use.
const loaded = new Map();
function lazyPage(load, name) {
  return function LazyPage(props) {
    const [Page, setPage] = useState(() => loaded.get(name) || null);
    const [error, setError] = useState(null);
    useEffect(() => {
      if (Page) return;
      load().then((m) => { loaded.set(name, m[name]); setPage(() => m[name]); }, setError);
    }, []);
    if (error) return html`<div class="panel"><div class="empty"><h1 class="display">This page failed to load</h1><p>${String(error.message || error)}</p><button type="button" class="btn" onClick=${() => location.reload()}>Reload</button></div></div>`;
    return Page ? html`<${Page} ...${props} />` : html`<div class="panel" style="padding:24px" aria-busy="true"><p class="muted" style="margin:0">Loading…</p></div>`;
  };
}
const ProblemPage = lazyPage(() => import('./pages/problem.js'), 'ProblemPage');
const MockRunPage = lazyPage(() => import('./pages/mock-run.js'), 'MockRunPage');

const NAV = [
  { path: '/problems', label: 'Problems', match: ['problems', 'p'] },
  { path: '/sheets', label: 'Sheets', match: ['sheets'] },
  { path: '/mcq', label: 'MCQ', match: ['mcq', 'quiz'] },
  { path: '/companies', label: 'Companies', match: ['companies', 'c'] },
  { path: '/oa', label: 'Mock OA', match: ['oa'] },
  { path: '/add', label: 'Add content', match: ['add'] },
];

function resolve(route) {
  const [a, b, c] = route.parts;
  if (!a) return { page: HomePage };
  if (a === 'problems') return { page: ProblemsPage };
  if (a === 'p' && b) return { page: ProblemPage, props: { id: b }, wide: true };
  if (a === 'mcq' && !b) return { page: McqHome };
  if (a === 'mcq' && b && !c) return { page: McqSetPage, props: { id: b } };
  if (a === 'mcq' && b && c) return { page: McqRunPage, props: { id: b, mode: c } };
  if (a === 'quiz') return { page: QuizRunPage };
  if (a === 'sheets' && !b) return { page: SheetsPage };
  if (a === 'sheets' && b) return { page: SheetPage, props: { id: b } };
  if (a === 'companies') return { page: CompaniesPage };
  if (a === 'c' && b) return { page: CompanyPage, props: { id: b } };
  if (a === 'oa' && !b) return { page: MockListPage };
  if (a === 'oa' && b && !c) return { page: CollectionPage, props: { id: b } };
  if (a === 'oa' && b && c === 'run') return { page: MockRunPage, props: { id: b }, wide: true };
  if (a === 'add') return { page: AddContentPage };
  if (a === 'settings') return { page: SettingsPage };
  return { page: NotFound };
}

function NotFound() {
  return html`<div class="panel"><div class="empty"><h1 class="display">Nothing here</h1>
    <p>That address does not match a page. <a href="#/">Go to the start page</a> or press <span class="kbd">/</span> to search.</p></div></div>`;
}

// ---------- theme picker ----------
function ThemePicker() {
  const t = useTheme();
  return html`<${Popover} label="Theme" button=${html`<${Icon} name="theme" size=${18} />`}>
    <div class="stack tight">
      <div class="label">Palette</div>
      <div class="theme-cards">
        ${Object.entries(FAMILIES).map(([id, f]) => html`<button type="button" class="theme-card" aria-pressed=${t.family === id ? 'true' : 'false'} onClick=${() => setTheme({ family: id })}>
          <span class="swatch" aria-hidden="true">${f.swatch[t.resolved].map((c) => html`<i style=${`background:${c}`}></i>`)}</span>
          <span><span class="name">${f.name}</span><br /><span class="desc">${f.desc}</span></span>
        </button>`)}
      </div>
      <div class="label" style="margin-top:6px">Mode</div>
      <${Seg} name="theme-mode" label="Colour mode" value=${t.mode} onChange=${(mode) => setTheme({ mode })}
        options=${Object.entries(MODES).map(([value, label]) => ({ value, label }))} />
    </div>
  <//>`;
}

// ---------- command palette ----------
function paletteItems() {
  const idx = getIndex();
  const pages = [
    ['Start page', '/'], ['Problems', '/problems'], ['Sheets', '/sheets'], ['MCQ practice', '/mcq'], ['Companies', '/companies'],
    ['Mock OAs', '/oa'], ['Add content (agent prompt)', '/add'], ['Settings', '/settings'],
  ].map(([t, p]) => ({ kind: 'Page', title: t, to: p, hay: t.toLowerCase() }));
  const problems = idx.problems.map((p) => ({
    kind: 'Problem', title: p.title, meta: `${pad3(p.number)} · ${p.companies.map((c) => companyName(c, true)).join(', ') || MODE_LABEL[p.mode]}`,
    to: `/p/${p.id}`, hay: `${p.title} ${p.id} ${pad3(p.number)} ${p.topics.join(' ')} ${p.companies.join(' ')} ${p.companies.map((c) => companyName(c)).join(' ')}`.toLowerCase(),
  }));
  const mcq = idx.mcq.map((s) => ({ kind: 'MCQ set', title: s.title, meta: `${s.count} questions`, to: `/mcq/${s.id}`, hay: `${s.title} ${s.topics.join(' ')} ${s.companies.join(' ')} mcq`.toLowerCase() }));
  const cols = idx.collections.map((c) => ({ kind: 'Mock OA', title: c.title, meta: companyName(c.company, true), to: `/oa/${c.id}`, hay: `${c.title} ${c.company} mock oa`.toLowerCase() }));
  const cos = idx.companies.map((c) => ({ kind: 'Company', title: c.name, meta: `${c.problems} problems · ${c.mcqQuestions} MCQs`, to: `/c/${c.id}`, hay: `${c.name} ${c.short} ${c.id}`.toLowerCase() }));
  const sheets = (idx.sheets || []).flatMap((sh) => [
    { kind: 'Sheet', title: sh.title, meta: `${sh.count} problems`, to: `/sheets/${sh.id}`, hay: `${sh.title} ${sh.short} sheet`.toLowerCase() },
    // Sheet problems not built here open the sheet filtered to them (the original link is one click away).
    ...sh.sections.flatMap((sec) => sec.items.filter((it) => !it.problem).map((it) => ({
      kind: sh.short, title: it.title, meta: sec.title, to: href(`/sheets/${sh.id}`, { q: it.title }).slice(1),
      hay: `${it.title} ${it.cses || ''} ${sh.short} ${sec.title}`.toLowerCase(),
    }))),
  ]);
  const actions = [
    { kind: 'Action', title: 'Random unsolved problem', run: 'random', hay: 'random problem pick surprise' },
    { kind: 'Action', title: 'Switch to dark mode', run: () => setTheme({ mode: 'dark' }), hay: 'dark mode theme night' },
    { kind: 'Action', title: 'Switch to light mode', run: () => setTheme({ mode: 'light' }), hay: 'light mode theme day' },
    ...Object.entries(FAMILIES).map(([id, f]) => ({ kind: 'Action', title: `Use the ${f.name} theme`, run: () => setTheme({ family: id }), hay: `theme palette ${f.name}`.toLowerCase() })),
  ];
  return [...problems, ...mcq, ...cols, ...sheets, ...cos, ...pages, ...actions];
}

function CommandPalette({ open, onClose }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const dlg = useRef();
  const input = useRef();
  const all = useMemo(() => (open ? paletteItems() : []), [open]);
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const xs = words.length ? all.filter((it) => words.every((w) => it.hay.includes(w))) : all.filter((it) => it.kind !== 'Action');
    return xs.slice(0, 40);
  }, [q, all]);
  useEffect(() => {
    const d = dlg.current;
    if (open && !d.open) { d.showModal(); setQ(''); setSel(0); requestAnimationFrame(() => input.current?.focus()); }
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => setSel(0), [q]);
  useEffect(() => { dlg.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  const choose = (it) => {
    if (!it) return;
    onClose();
    if (it.run === 'random') {
      const pool = getIndex().problems.filter((p) => progress.get().problems[p.id]?.status !== 'solved');
      const pick = (pool.length ? pool : getIndex().problems)[Math.floor(Math.random() * (pool.length || getIndex().problems.length))];
      if (pick) navigate(`/p/${pick.id}`);
    } else if (typeof it.run === 'function') it.run();
    else navigate(it.to);
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[sel]); }
  };
  return html`<dialog ref=${dlg} class="dlg palette-dlg" aria-label="Jump to" onCancel=${(e) => { e.preventDefault(); onClose(); }} onClose=${() => open && onClose()}
      onClick=${(e) => { if (e.target === dlg.current) onClose(); }}>
    ${open && html`
      <div class="palette-input"><${Icon} name="search" size=${16} />
        <input ref=${input} value=${q} onInput=${(e) => setQ(e.currentTarget.value)} onKeyDown=${onKey} placeholder="Problem, company, topic, MCQ set…"
          role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant=${results[sel] ? `pal-${sel}` : null} aria-label="Search" />
      </div>
      <ul class="palette-list" id="palette-list" role="listbox" aria-label="Results">
        ${results.map((it, i) => html`<li id=${`pal-${i}`} data-i=${i} role="option" aria-selected=${i === sel ? 'true' : 'false'}
            onMouseMove=${() => setSel(i)} onClick=${() => choose(it)}>
          <span class="label kind">${it.kind}</span><span class="t">${it.title}</span>${it.meta && html`<span class="meta">${it.meta}</span>`}
        </li>`)}
        ${!results.length && html`<li aria-disabled="true"><span class="muted">No matches for “${q}”.</span></li>`}
      </ul>
      <div class="palette-foot"><span><span class="kbd">↑</span> <span class="kbd">↓</span> move</span><span><span class="kbd">Enter</span> open</span><span><span class="kbd">Esc</span> close</span></div>`}
  </dialog>`;
}

const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest?.('.cm-editor'));

export function App() {
  const route = useRoute();
  const { page: Page, props = {}, wide = false } = resolve(route);
  const [palette, setPalette] = useState(false);
  const topbar = useRef();
  const main = useRef();
  const first = useRef(true);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setPalette(true); }
      else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(document.activeElement) && !document.querySelector('dialog[open]')) { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const el = topbar.current;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--topbar-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // New page: scroll to top and move focus to the content, so keyboard and screen-reader users start there.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [route.path]);

  const section = route.parts[0] || '';
  return html`<div class="app">
    <a class="skip-link" href="#main" onClick=${(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to content</a>
    <header class="topbar" ref=${topbar}>
      <a class="brand" href="#/" aria-label="OA Arena, start page"><${Icon} name="logo" size=${22} /><span class="brand-word">OA Arena</span></a>
      <nav class="nav" aria-label="Main">
        ${NAV.map((n) => html`<a href=${'#' + n.path} aria-current=${n.match.includes(section) ? 'page' : null}>${n.label}</a>`)}
      </nav>
      <div class="topbar-tools">
        <button type="button" class="jump" onClick=${() => setPalette(true)} aria-label="Jump to (slash)">
          <${Icon} name="search" size=${14} /><span class="jump-text">Jump to</span><span class="kbd">/</span>
        </button>
        <${ThemePicker} />
        <a class="icon-btn" href="#/settings" aria-label="Settings" title="Settings" aria-current=${section === 'settings' ? 'page' : null}><${Icon} name="gear" size=${18} /></a>
      </div>
    </header>
    <main id="main" class=${'page' + (wide ? ' wide' : '')} ref=${main} tabindex="-1">
      <${Page} key=${route.parts.slice(0, 3).join('/')} ...${props} route=${route} />
    </main>
    ${!wide && html`<footer class="footer">Runs C++, Python and SQL in this tab · progress stays in this browser · <a href=${href('/add')}>add problems</a> · <a href=${href('/settings')}>settings</a></footer>`}
    <${CommandPalette} open=${palette} onClose=${() => setPalette(false)} />
    <${Toasts} />
    <${ConfirmHost} />
  </div>`;
}
