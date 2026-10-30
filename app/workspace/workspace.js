// The problem workspace: statement | editor + console, wired to the in-browser judge.
import { html, useEffect, useRef, useState, useCallback } from 'htm/preact';
import { signatureOf } from '../../judge/types.js';
import { cppStarter, pyStarter, cppSignatureLine, pySignatureLine } from '../../judge/starters.js';
import { runJudge, warmEngine } from '../../engines/judge.js';
import { engineStatus } from '../../engines/hosts.js';
import { loadProblem, loadReference, loadStarterFile } from '../lib/content.js';
import { settings, progress, useStore, load, save, loadDraft, saveDraft, markProblem, touchRecent, addSubmission, listSubmissions } from '../lib/store.js';
import { useTheme } from '../lib/theme.js';
import { href } from '../lib/router.js';
import { CodeEditor, parseClang, parsePython } from '../editor/editor.js';
import { Icon, Popover, Splitter, Tabs, toast, confirmDialog, useMedia, LANG_LABEL, Bar } from '../ui.js';
import { StatementPanel } from './statement.js';
import { useProblemNav } from './nav.js';
import { ConsolePanel } from './console.js';
import { parseCustom, customToRunnable } from './io.js';

const FILE = { cpp: 'solution.cpp', python: 'solution.py', sql: 'query.sql' };
const sqlSchema = (meta) => (meta.type === 'sql' ? Object.fromEntries(Object.entries(meta.sql.tables).map(([t, cols]) => [t, cols.map((c) => (Array.isArray(c) ? c[0] : c))])) : null);

async function starterFor(meta, lang) {
  const file = await loadStarterFile(meta.id, lang).catch(() => null);
  if (file) return file;
  if (lang === 'sql') {
    const tables = Object.entries(sqlSchema(meta)).map(([t, cols]) => `${t}(${cols.join(', ')})`).join(', ');
    return `-- SQLite. Tables: ${tables}\nSELECT\n`;
  }
  const sig = meta.mode === 'stdio' ? null : signatureOf(meta);
  return lang === 'cpp' ? cppStarter(meta, sig) : pyStarter(meta, sig);
}

function EditorSettings() {
  const s = useStore(settings);
  const set = (patch) => settings.set(patch);
  return html`<${Popover} label="Editor settings" buttonClass="icon-btn quiet" button=${html`<${Icon} name="gear" size=${16} />`}>
    <div class="stack tight" style="min-width:240px">
      <div class="label">Editor</div>
      <label class="row between">Font size
        <select class="select" value=${s.fontSize} onChange=${(e) => set({ fontSize: +e.currentTarget.value })}>${[12, 13, 14, 15, 16, 18, 20].map((n) => html`<option value=${n}>${n}px</option>`)}</select></label>
      <label class="row between">Indent
        <select class="select" value=${s.tabSize} onChange=${(e) => set({ tabSize: +e.currentTarget.value })}><option value="4">4 spaces</option><option value="2">2 spaces</option></select></label>
      <label class="check"><input type="checkbox" checked=${s.autocomplete} onChange=${(e) => set({ autocomplete: e.currentTarget.checked })} /> Suggestions while typing</label>
      <label class="check"><input type="checkbox" checked=${s.closeBrackets} onChange=${(e) => set({ closeBrackets: e.currentTarget.checked })} /> Close brackets and quotes</label>
      <label class="check"><input type="checkbox" checked=${s.wrap} onChange=${(e) => set({ wrap: e.currentTarget.checked })} /> Wrap long lines</label>
      <label class="check"><input type="checkbox" checked=${s.vim} onChange=${(e) => set({ vim: e.currentTarget.checked })} /> Vim keys</label>
      <p class="small muted" style="margin:4px 0 0">Ctrl+' run · Ctrl+Enter submit · Ctrl+F find · Ctrl+/ comment · Ctrl+Space suggestions</p>
    </div>
  <//>`;
}

function EngineLine({ lang, busy }) {
  const [st, setSt] = useState(engineStatus());
  const [warm, setWarm] = useState(null);
  useEffect(() => { const t = setInterval(() => setSt(engineStatus()), 1500); return () => clearInterval(t); }, []);
  const ready = lang === 'cpp' ? st.compiler === 'ready' : lang === 'python' ? st.python === 'ready' : st.sql === 'ready';
  const size = { cpp: '19 MB', python: '14 MB', sql: '1 MB' }[lang];
  const start = async () => {
    setWarm({ loaded: 0, total: 0 });
    try { await warmEngine(lang, (e) => setWarm(e.stage === 'download' ? e : { ...e, loaded: 0, total: 0 })); toast(`${LANG_LABEL[lang]} engine ready`); } catch (e) { toast(`Engine failed to start: ${e.message}`, 'fail'); }
    setWarm(null);
    setSt(engineStatus());
  };
  return html`<div class="engine-strip">
    ${warm ? html`<span>Loading ${LANG_LABEL[lang]} engine</span><${Bar} value=${warm.total ? warm.loaded / warm.total : null} label="Engine download" />`
      : ready ? html`<span><span class="tone-pass" aria-hidden="true">●</span> ${LANG_LABEL[lang]} engine ready</span>`
      : html`<span>${LANG_LABEL[lang]} engine loads on the first run (${size}, cached after that)</span>${!busy && html`<button type="button" class="linklike small" onClick=${start}>load now</button>`}`}
    <span class="push nowrap keys-hint">Ctrl+' run · Ctrl+Enter submit</span>
  </div>`;
}

function Loading() {
  return html`<div class="ws" aria-busy="true"><div class="panel" style="padding:24px"><p class="muted">Loading the problem…</p></div></div>`;
}

/** query: the page's query string; its ?list=… sets the list previous / next step through (none in a mock OA). */
export function Workspace({ id, mock = null, query = null }) {
  const [P, setP] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { setP(null); setError(null); loadProblem(id).then(setP, setError); }, [id]);
  if (error) {
    return html`<div class="panel"><div class="empty"><h1 class="display">Problem not found</h1><p>${String(error.message || error)}</p><a class="btn" href=${href('/problems')}>All problems</a></div></div>`;
  }
  if (!P) return html`<${Loading} />`;
  return html`<${WorkspaceInner} key=${id} P=${P} mock=${mock} query=${query} />`;
}

function WorkspaceInner({ P, mock, query }) {
  const meta = P.meta;
  const nav = useProblemNav(meta.id, query, !mock);
  const s = useStore(settings);
  const theme = useTheme();
  const langs = meta.type === 'sql' ? ['sql'] : meta.languages || ['cpp', 'python'];
  const [lang, setLang] = useState(() => {
    const last = progress.get().problems[meta.id]?.lastLang;
    return langs.includes(last) ? last : langs.includes(settings.get().lang) ? settings.get().lang : langs[0];
  });
  const [stTab, setStTab] = useState('brief');
  const [conTab, setConTab] = useState('tests');
  const [run, setRun] = useState(null);
  const [probe, setProbe] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(true);
  const [subKey, setSubKey] = useState(0);
  const [subCount, setSubCount] = useState(0);
  const [customs, setCustomsState] = useState(() => load(`custom:${meta.id}`, []) || []);
  const [customErrors, setCustomErrors] = useState({});
  const [pane, setPane] = useState('problem');
  const [layout, setLayout] = useState(() => load('layout', {}) || {});
  const [collapsed, setCollapsed] = useState(false);
  const wide = useMedia('(min-width: 1024px)');
  const host = useRef();
  const editor = useRef(null);
  const langRef = useRef(lang);
  const codeRef = useRef('');
  const saveTimer = useRef(null);
  const abortRef = useRef(null);
  const busyRef = useRef(false);
  const startRef = useRef(null);
  const examples = (P.suite.cases || []).filter((c) => c.kind === 'example');
  const canProbe = !!P.suite.scaling && meta.type !== 'sql';
  const sig = meta.type === 'sql' || meta.mode === 'stdio' ? null : signatureOf(meta);
  const sigHint = sig && meta.mode === 'function' ? (lang === 'python' ? pySignatureLine(sig) : cppSignatureLine(sig)) : null;

  const flushSave = useCallback(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (editor.current) { saveDraft(meta.id, langRef.current, codeRef.current); setSaved(true); }
  }, [meta.id]);

  // Create the editor once; language switches reuse it.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const doc = loadDraft(meta.id, lang)?.code ?? (await starterFor(meta, lang));
      if (cancelled || !host.current) return;
      codeRef.current = doc;
      editor.current = new CodeEditor(host.current, {
        doc, lang, schema: sqlSchema(meta), settings: settings.get(), label: `${meta.title}: ${LANG_LABEL[lang]} solution`,
        onChange: (d) => { codeRef.current = d; setSaved(false); clearTimeout(saveTimer.current); saveTimer.current = setTimeout(flushSave, 700); },
        onRun: () => startRef.current('run'), onSubmit: () => startRef.current('submit'),
        onSave: () => { flushSave(); toast('Saved in this browser'); },
      });
    })();
    if (settings.get().preloadEngine) setTimeout(() => warmEngine(lang).catch(() => {}), 800);
    touchRecent({ type: 'problem', id: meta.id, at: Date.now() });
    markProblem(meta.id, { opened: Date.now() });
    return () => { cancelled = true; if (saveTimer.current) flushSave(); editor.current?.destroy(); editor.current = null; abortRef.current?.abort(); };
  }, []);

  useEffect(() => { editor.current?.configure(s); }, [s]);
  useEffect(() => { requestAnimationFrame(() => editor.current?.refreshTheme()); }, [theme.family, theme.resolved]);
  useEffect(() => { listSubmissions(meta.id).then((r) => setSubCount(r.length)); }, [subKey]);
  useEffect(() => { save(`custom:${meta.id}`, customs); }, [customs]);
  useEffect(() => { const t = setTimeout(() => save('layout', layout), 300); return () => clearTimeout(t); }, [layout]);
  useEffect(() => { if (wide) requestAnimationFrame(() => editor.current?.view.requestMeasure()); }, [wide, pane]);

  // Ctrl+' / Ctrl+Enter also work when focus is outside the editor.
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.target.closest?.('.cm-editor') || document.querySelector('dialog[open]')) return;
      if (e.key === 'Enter') { e.preventDefault(); startRef.current('submit'); }
      else if (e.key === "'") { e.preventDefault(); startRef.current('run'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const switchLang = async (l) => {
    if (l === langRef.current || busyRef.current) return;
    flushSave();
    const doc = loadDraft(meta.id, l)?.code ?? (await starterFor(meta, l));
    codeRef.current = doc;
    langRef.current = l;
    editor.current?.reset(doc, l, sqlSchema(meta));
    setLang(l);
    setSaved(true);
    markProblem(meta.id, { lastLang: l });
    if (l !== 'sql') settings.set({ lang: l });
  };

  const loadCode = async (l, code) => {
    if (l !== langRef.current) await switchLang(l);
    editor.current?.replace(code);
    if (!wide) setPane('code');
    toast('Loaded into the editor · Ctrl+Z to undo');
  };

  // Saves the editor's code as a file. For full-program problems that is exactly what CSES (or any judge) accepts.
  const exportCode = () => {
    const l = langRef.current;
    const code = editor.current?.doc ?? codeRef.current;
    const name = `${meta.id}.${{ cpp: 'cpp', python: 'py', sql: 'sql' }[l]}`;
    const blob = new Blob([code.endsWith('\n') ? code : code + '\n'], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(meta.cses ? `Saved ${name}: upload it on CSES task ${meta.cses.task} (Submit tab)` : `Saved ${name}`);
  };
  const exportLabel = meta.cses ? (lang === 'cpp' ? 'Export .cpp for CSES' : 'Export the code for CSES') : 'Download the code as a file';

  const resetCode = async () => {
    const ok = await confirmDialog({ title: 'Reset to the starter code?', body: 'Your current code in this language is replaced. Ctrl+Z in the editor undoes it.', ok: 'Reset', danger: true });
    if (!ok) return;
    editor.current?.replace(await starterFor(meta, langRef.current));
    editor.current?.setDiagnostics([]);
  };

  const start = async (kind, { auto = false } = {}) => {
    if (busyRef.current || !editor.current) return;
    const ed = editor.current;
    const l = langRef.current;
    const code = ed.doc;
    flushSave();
    let customTests = [];
    if (kind === 'run' && customs.length) {
      const errs = {};
      for (const c of customs) { const r = parseCustom(meta, c); if (r.error) errs[c.id] = r; else customTests.push(customToRunnable(meta, c, r.input)); }
      setCustomErrors(errs);
      if (Object.keys(errs).length) { setConTab('tests'); if (!wide) setPane('console'); toast('A custom test has an error: fix it or delete it', 'fail'); return; }
    } else setCustomErrors({});
    busyRef.current = true;
    setBusy(true);
    const referenceCode = customTests.length ? await loadReference(meta.id, l).catch(() => null) : null;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const setter = kind === 'probe' ? setProbe : setRun;
    let cur = { kind, lang: l, code, status: 'running', phase: 'prepare', tests: [], results: {}, runningIndex: null, engine: null, compiled: null, summary: null, startedAt: Date.now() };
    setter(cur);
    if (kind === 'probe') { if (!auto) setConTab('probe'); }
    else { setConTab('result'); setProbe(null); }
    if (collapsed) setCollapsed(false);
    if (!wide && kind !== 'probe') setPane('console');
    ed.setDiagnostics([]);
    const update = (patch) => { cur = { ...cur, ...patch }; setter(cur); };
    const onEvent = (e) => {
      if (e.type === 'phase') update({ phase: e.phase });
      else if (e.type === 'tests') update({ tests: e.tests });
      else if (e.type === 'engine') update({ engine: e });
      else if (e.type === 'compiled') update({ compiled: e });
      else if (e.type === 'running') update({ runningIndex: e.index });
      else if (e.type === 'result') update({ results: { ...cur.results, [e.result.id]: e.result } });
    };
    const res = await runJudge({
      problem: meta, suiteText: P.suiteText, genUrl: P.genUrl, checkerUrl: P.checkerUrl, lang: l, code, kind, customTests, referenceCode,
      onEvent, signal: ctrl.signal, stopOnFirstFail: settings.get().stopOnFirstFail,
    });
    update({ status: 'done', summary: res.summary });
    abortRef.current = null;
    busyRef.current = false;
    setBusy(false);
    const sm = res.summary;
    if (sm.verdict === 'CE') ed.setDiagnostics(l === 'cpp' ? parseClang(sm.message) : parsePython(sm.message));
    else if (sm.failing?.verdict === 'RE' && l === 'python') ed.setDiagnostics(parsePython(sm.failing.message));
    if (kind === 'probe') return;
    if (kind === 'run') { markProblem(meta.id, { status: 'attempted', lastLang: l }); return; }
    if (sm.aborted) return;
    await addSubmission({
      problemId: meta.id, lang: l, code, verdict: sm.verdict, passed: sm.passed ?? 0, total: sm.total ?? 0, maxTimeMs: sm.maxTimeMs, maxMemBytes: sm.maxMemBytes,
      failing: sm.failing ? { id: sm.failing.id, title: sm.failing.title, verdict: sm.failing.verdict, message: (sm.failing.message || '').slice(0, 300) } : null, mock: !!mock,
    });
    setSubKey((k) => k + 1);
    const prev = progress.get().problems[meta.id] || {};
    if (sm.verdict === 'AC') {
      markProblem(meta.id, { status: 'solved', lastLang: l, solvedAt: prev.solvedAt || Date.now(), firstSolvedLang: prev.firstSolvedLang || l });
      toast(`Accepted · ${sm.passed}/${sm.total} tests`, 'pass');
      if (canProbe && settings.get().autoProbe && !mock) setTimeout(() => startRef.current('probe', { auto: true }), 50);
    } else {
      markProblem(meta.id, { status: 'attempted', lastLang: l });
    }
    mock?.onSubmit?.(meta.id, sm, l);
  };
  startRef.current = start;

  const stop = () => abortRef.current?.abort();
  const leftPx = layout.left || null;
  const bottomPx = layout.bottom || null;
  const panes = [{ id: 'problem', label: 'Problem' }, { id: 'code', label: 'Code' }, { id: 'console', label: run?.status === 'running' ? 'Result …' : 'Tests · result' }];

  return html`<div>
    <${Tabs} class="ws-switch" label="Workspace panes" idPrefix="pane" value=${pane} onChange=${setPane} tabs=${panes} />
    <div class="ws" style=${leftPx ? `--ws-left:${leftPx}px` : ''}>
      <${StatementPanel} P=${P} lang=${lang} mock=${!!mock} nav=${nav} onLoadCode=${mock ? null : loadCode} submissionsKey=${subKey} tab=${stTab} setTab=${setStTab}
        submissionCount=${subCount} hidden=${!wide && pane !== 'problem'} />
      <${Splitter} orientation="vertical" value=${leftPx || 520} min=${300} max=${(r) => r.width - 380} label="Resize the problem panel" onResize=${(px) => setLayout((x) => ({ ...x, left: Math.round(px) }))} />
      <div class=${'ws-pane ws-right' + (collapsed && wide ? ' collapsed' : '') + (!wide && pane === 'problem' ? ' off' : '')} style=${bottomPx && !collapsed ? `--ws-bottom:${bottomPx}px` : ''}>
        <section class=${'panel editor-panel' + (!wide && pane !== 'code' ? ' ws-pane off' : '')} aria-label="Code">
          <div class="toolbar">
            ${langs.length > 1
              ? html`<select class="select" aria-label="Language" value=${lang} disabled=${busy} onChange=${(e) => switchLang(e.currentTarget.value)}>${langs.map((l) => html`<option value=${l}>${LANG_LABEL[l]}</option>`)}</select>`
              : html`<span class="tag">${LANG_LABEL[lang]}</span>`}
            <span class="file">${FILE[lang]} · ${saved ? 'saved' : 'editing'}</span>
            <div class="actions">
              <${EditorSettings} />
              <button type="button" class="icon-btn quiet" onClick=${exportCode} aria-label=${exportLabel} title=${exportLabel}><${Icon} name="download" size=${16} /></button>
              <button type="button" class="icon-btn quiet" onClick=${resetCode} aria-label="Reset to the starter code" title="Reset to the starter code"><${Icon} name="reset" size=${16} /></button>
              <button type="button" class="btn" onClick=${() => start('run')} disabled=${busy} title="Run the examples and your tests (Ctrl+')"><${Icon} name="play" size=${12} /> Run</button>
              <button type="button" class="btn primary" onClick=${() => start('submit')} disabled=${busy} title="Run every test (Ctrl+Enter)">Submit</button>
            </div>
          </div>
          <div class="editor-host" ref=${host}></div>
          <${EngineLine} lang=${lang} busy=${busy} />
        </section>
        <${Splitter} orientation="horizontal" invert value=${bottomPx || 300} min=${110} max=${(r) => r.height - 160} label="Resize the console"
          onResize=${(px) => { setCollapsed(false); setLayout((x) => ({ ...x, bottom: Math.round(px) })); }} />
        <${ConsolePanel} problem=${meta} tab=${conTab} setTab=${setConTab} run=${run} probe=${probe} examples=${examples}
          customs=${customs} setCustoms=${setCustomsState} customErrors=${customErrors} onGoto=${(line) => { if (!wide) setPane('code'); editor.current?.goto(line); }}
          onStop=${stop} onProbe=${() => start('probe')} canProbe=${canProbe} busy=${busy} sigHint=${sigHint} lang=${lang} nextUp=${nav?.next ? { ...nav.next, list: nav.list.title } : null}
          collapsed=${collapsed && wide} onToggle=${wide ? () => setCollapsed(!collapsed) : null} hidden=${!wide && pane !== 'console'} />
      </div>
    </div>
  </div>`;
}
