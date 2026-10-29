// Settings: appearance, editor, judge behaviour, engines, data export/import/reset.
import { html, useEffect, useRef, useState } from 'htm/preact';
import { settings, useStore, exportAll, importAll, resetAll } from '../lib/store.js';
import { FAMILIES, MODES, useTheme, setTheme } from '../lib/theme.js';
import { getIndex } from '../lib/content.js';
import { warmEngine } from '../../engines/judge.js';
import { engineStatus } from '../../engines/hosts.js';
import { engineCacheSize, clearEngineCache } from '../../engines/assets.js';
import { calibrate, deviceInfo } from '../../engines/device.js';
import { formatBytes } from '../../judge/display.js';
import { Seg, Bar, toast, confirmDialog, useDocumentTitle, LANG_LABEL } from '../ui.js';

function Row({ label, hint, children }) {
  return html`<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--rule);gap:12px">
    <div class="stack tight" style="gap:2px;max-width:56ch"><span>${label}</span>${hint && html`<span class="small muted">${hint}</span>`}</div>
    <div class="row">${children}</div>
  </div>`;
}

const Toggle = ({ checked, onChange, label }) => html`<label class="check"><input type="checkbox" checked=${checked} onChange=${(e) => onChange(e.currentTarget.checked)} /><span class="sr-only">${label}</span>${checked ? 'On' : 'Off'}</label>`;

function Engines() {
  const prefs = useStore(settings);
  const [st, setSt] = useState(engineStatus());
  const [size, setSize] = useState(null);
  const [loading, setLoading] = useState({});
  const refresh = async () => { setSt(engineStatus()); setSize(await engineCacheSize().catch(() => null)); };
  useEffect(() => { refresh(); }, []);
  const load = async (lang) => {
    setLoading((x) => ({ ...x, [lang]: { loaded: 0, total: 0 } }));
    try { await warmEngine(lang, (e) => setLoading((x) => ({ ...x, [lang]: e }))); toast(`${LANG_LABEL[lang]} engine ready`); } catch (e) { toast(`Could not start: ${e.message}`, 'fail'); }
    setLoading((x) => ({ ...x, [lang]: null }));
    refresh();
  };
  const ready = { cpp: st.compiler === 'ready', python: st.python === 'ready', sql: st.sql === 'ready' };
  const sizes = { cpp: 'about 19 MB', python: 'about 14 MB', sql: 'about 1 MB' };
  return html`<div>
    ${['cpp', 'python', 'sql'].map((l) => html`<${Row} label=${LANG_LABEL[l]} hint=${`${sizes[l]} download the first time, then cached in this browser`}>
      ${loading[l] ? html`<div style="width:160px"><${Bar} value=${loading[l].total ? loading[l].loaded / loading[l].total : null} label="Loading" /></div>`
        : ready[l] ? html`<span class="tone-pass">ready</span>` : html`<button type="button" class="btn small" onClick=${() => load(l)}>Load now</button>`}
    <//>`)}
    <${Row} label="Load in the background" hint="Start the engine for a problem's language as soon as the problem opens, so the first Run is instant. Downloads the engine even if you only read.">
      <label class="check"><input type="checkbox" checked=${prefs.preloadEngine} onChange=${(e) => settings.set({ preloadEngine: e.currentTarget.checked })} /><span class="sr-only">Load engines in the background</span>${prefs.preloadEngine ? 'On' : 'Off'}</label>
    <//>
    <${Row} label="Downloaded engine files" hint="Clearing frees the space; the next run downloads them again.">
      <span class="mono muted">${size == null ? '…' : formatBytes(size)}</span>
      <button type="button" class="btn small quiet" onClick=${async () => { await clearEngineCache(); toast('Engine cache cleared'); refresh(); }}>Clear</button>
    <//>
  </div>`;
}

function DeviceSpeed() {
  const [info, setInfo] = useState(() => deviceInfo());
  const [busy, setBusy] = useState(false);
  return html`<${Row} label="Device speed" hint="A short benchmark. Time limits are stretched, never tightened, on machines slower than the reference, so a correct solution does not time out because the laptop is old.">
    <span class="mono">${info.factor > 1.01 ? `×${info.factor} limits` : 'full speed'} <span class="muted">(${info.ms} ms)</span></span>
    <button type="button" class="btn small quiet" disabled=${busy} onClick=${() => { setBusy(true); setTimeout(() => { setInfo(calibrate()); setBusy(false); }, 30); }}>${busy ? 'Measuring…' : 'Measure again'}</button>
  <//>`;
}

function Data() {
  const file = useRef();
  const doExport = async () => {
    const data = await exportAll();
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `oa-arena-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const doImport = async (e) => {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!f) return;
    try { await importAll(JSON.parse(await f.text())); toast('Progress imported', 'pass'); } catch (err) { toast(`Import failed: ${err.message}`, 'fail'); }
  };
  const doReset = async () => {
    if (await confirmDialog({ title: 'Erase all progress?', body: 'Solved marks, drafts, submissions, MCQ answers and mock results are deleted from this browser. Export first if you want a copy.', ok: 'Erase everything', danger: true })) {
      await resetAll();
      toast('All progress erased');
    }
  };
  return html`<div>
    <${Row} label="Export" hint="Everything this site stored: progress, drafts, submissions with code, MCQ history."><button type="button" class="btn small" onClick=${doExport}>Download JSON</button><//>
    <${Row} label="Import" hint="Merge an export file, for example from another browser.">
      <input ref=${file} type="file" accept="application/json,.json" class="sr-only" id="import-file" onChange=${doImport} />
      <button type="button" class="btn small" onClick=${() => file.current.click()}>Choose file</button><//>
    <${Row} label="Erase" hint="Start from scratch on this browser. The theme is kept."><button type="button" class="btn small danger" onClick=${doReset}>Erase all progress</button><//>
  </div>`;
}

export function SettingsPage() {
  useDocumentTitle('Settings');
  const s = useStore(settings);
  const t = useTheme();
  const set = (patch) => settings.set(patch);
  return html`<div class="stack loose" style="max-width:920px">
    <h1 class="display">Settings</h1>
    <section class="panel" aria-labelledby="set-look"><div class="panel-head"><h2 class="label grow" id="set-look">Appearance</h2></div>
      <div class="panel-body stack">
        <div class="theme-cards" style="grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))">
          ${Object.entries(FAMILIES).map(([id, f]) => html`<button type="button" class="theme-card" aria-pressed=${t.family === id ? 'true' : 'false'} onClick=${() => setTheme({ family: id })}>
            <span class="swatch" aria-hidden="true">${f.swatch[t.resolved].map((c) => html`<i style=${`background:${c}`}></i>`)}</span>
            <span><span class="name">${f.name}</span><br /><span class="desc">${f.desc}</span></span></button>`)}
        </div>
        <div class="row"><span class="label">Mode</span><${Seg} name="set-mode" label="Colour mode" value=${t.mode} onChange=${(mode) => setTheme({ mode })} options=${Object.entries(MODES).map(([value, label]) => ({ value, label }))} /></div>
      </div></section>

    <section class="panel" aria-labelledby="set-editor"><div class="panel-head"><h2 class="label grow" id="set-editor">Editor</h2></div>
      <div class="panel-body" style="padding-top:4px">
        <${Row} label="Default language" hint="Used when you open a problem for the first time."><${Seg} name="set-lang" label="Default language" value=${s.lang} onChange=${(lang) => set({ lang })} options=${[{ value: 'cpp', label: 'C++17' }, { value: 'python', label: 'Python 3' }]} /><//>
        <${Row} label="Font size"><select class="select" value=${s.fontSize} onChange=${(e) => set({ fontSize: +e.currentTarget.value })}>${[12, 13, 14, 15, 16, 18, 20].map((n) => html`<option value=${n}>${n}px</option>`)}</select><//>
        <${Row} label="Indent"><select class="select" value=${s.tabSize} onChange=${(e) => set({ tabSize: +e.currentTarget.value })}><option value="4">4 spaces</option><option value="2">2 spaces</option></select><//>
        <${Row} label="Suggestions while typing" hint="STL and standard-library names with short notes, snippets (for, fastio, dsu, bsearch…), and names from your code. Ctrl+Space opens them on demand."><${Toggle} label="Suggestions" checked=${s.autocomplete} onChange=${(v) => set({ autocomplete: v })} /><//>
        <${Row} label="Close brackets and quotes"><${Toggle} label="Close brackets" checked=${s.closeBrackets} onChange=${(v) => set({ closeBrackets: v })} /><//>
        <${Row} label="Wrap long lines"><${Toggle} label="Wrap" checked=${s.wrap} onChange=${(v) => set({ wrap: v })} /><//>
        <${Row} label="Vim keys"><${Toggle} label="Vim" checked=${s.vim} onChange=${(v) => set({ vim: v })} /><//>
      </div></section>

    <section class="panel" aria-labelledby="set-judge"><div class="panel-head"><h2 class="label grow" id="set-judge">Judge</h2></div>
      <div class="panel-body" style="padding-top:4px">
        <${Row} label="Stop a submission at the first failing test" hint="Like most judges. Turn off to see every failing test (slower when several tests time out)."><${Toggle} label="Stop at first failure" checked=${s.stopOnFirstFail} onChange=${(v) => set({ stopOnFirstFail: v })} /><//>
        <${Row} label="Measure scaling after Accepted" hint="Runs the complexity probe automatically after an accepted submission."><${Toggle} label="Auto probe" checked=${s.autoProbe} onChange=${(v) => set({ autoProbe: v })} /><//>
        <${DeviceSpeed} />
        <p class="small muted" style="margin:10px 0 0">How limits are set: each problem keeps the original judge's limit (C++ on Linux). In the browser, C++ gets ×1.5 for WebAssembly; Python gets the platform's ×5 language allowance and ×2 for running on WebAssembly. Memory limits apply as stated.</p>
      </div></section>

    <section class="panel" aria-labelledby="set-eng"><div class="panel-head"><h2 class="label grow" id="set-eng">Engines</h2></div>
      <div class="panel-body" style="padding-top:4px"><${Engines} /></div></section>

    <section class="panel" aria-labelledby="set-mcq"><div class="panel-head"><h2 class="label grow" id="set-mcq">MCQ</h2></div>
      <div class="panel-body" style="padding-top:4px">
        <${Row} label="Keyboard shortcuts" hint="1–9 or A–J pick an option, arrows move, Enter checks, F flags, B bookmarks."><${Toggle} label="MCQ shortcuts" checked=${s.mcqShortcuts} onChange=${(v) => set({ mcqShortcuts: v })} /><//>
      </div></section>

    <section class="panel" aria-labelledby="set-data"><div class="panel-head"><h2 class="label grow" id="set-data">Your data</h2></div>
      <div class="panel-body" style="padding-top:4px"><${Data} />
        <p class="small muted" style="margin:10px 0 0">Nothing leaves this browser: there is no account and no server. Content version ${getIndex().version}.</p></div></section>
  </div>`;
}
