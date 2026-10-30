// Small shared UI pieces.
import { html, useEffect, useRef, useState, useCallback } from 'htm/preact';
import { renderMarkdown, renderInline, highlightLater } from './lib/markdown.js';

// ---------- icons ----------
const P = {
  search: html`<circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l4 4" stroke="currentColor" stroke-width="1.6"/>`,
  theme: html`<circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 2a7 7 0 0 1 0 14z" fill="currentColor"/>`,
  gear: html`<circle cx="9" cy="9" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 1.8v2.2M9 14v2.2M1.8 9H4M14 9h2.2M3.9 3.9l1.6 1.6M12.5 12.5l1.6 1.6M3.9 14.1l1.6-1.6M12.5 5.5l1.6-1.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  play: html`<path d="M5 3.5v11l9-5.5z" fill="currentColor"/>`,
  check: html`<path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.8"/>`,
  x: html`<path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.7"/>`,
  plus: html`<path d="M9 3v12M3 9h12" stroke="currentColor" stroke-width="1.7"/>`,
  trash: html`<path d="M3 5h12M7 5V3h4v2M5 5l1 10h6l1-10" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  copy: html`<rect x="6" y="6" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 12V3h9" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  bookmark: html`<path d="M5 2.5h8v13l-4-3-4 3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  bookmarkOn: html`<path d="M5 2.5h8v13l-4-3-4 3z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  flag: html`<path d="M4 16V2.5M4 3h9l-2 3.5 2 3.5H4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  clock: html`<circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 5v4l3 2" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  left: html`<path d="M11 3.5L5.5 9l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.7"/>`,
  right: html`<path d="M7 3.5L12.5 9 7 14.5" fill="none" stroke="currentColor" stroke-width="1.7"/>`,
  down: html`<path d="M3.5 7l5.5 5.5L14.5 7" fill="none" stroke="currentColor" stroke-width="1.7"/>`,
  up: html`<path d="M3.5 11.5L9 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.7"/>`,
  reset: html`<path d="M3.5 9a5.5 5.5 0 1 0 1.7-4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 2.5v3.5h3.5" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  stop: html`<rect x="4" y="4" width="10" height="10" fill="currentColor"/>`,
  external: html`<path d="M10 3h5v5M15 3l-7 7M13 11v4H3V5h4" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  chart: html`<path d="M2.5 15.5h13M4 12l3.5-4 3 2.5L15 4" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  download: html`<path d="M9 2.5v9M5 8l4 4 4-4M3 15.5h12" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  upload: html`<path d="M9 12.5v-9M5 7l4-4 4 4M3 15.5h12" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  list: html`<path d="M6.5 4.5h9M6.5 9h9M6.5 13.5h9" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 4.5h1.5M2.5 9h1.5M2.5 13.5h1.5" stroke="currentColor" stroke-width="1.8"/>`,
  shuffle: html`<path d="M2.5 5h3l6 8h4M2.5 13h3l1.6-2.1M11.6 6.9L12.5 5h3M13.5 3l2 2-2 2M13.5 11l2 2-2 2" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  logo: html`<rect x="1" y="1" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 4v14M4 11h14" stroke="var(--accent)" stroke-width="2"/>`,
};

export function Icon({ name, size = 16, label = null }) {
  const vb = name === 'logo' ? '0 0 22 22' : '0 0 18 18';
  return html`<svg width=${size} height=${size} viewBox=${vb} aria-hidden=${label ? null : 'true'} role=${label ? 'img' : null} aria-label=${label} focusable="false">${P[name]}</svg>`;
}

// ---------- content ----------
export function Markdown({ src, class: cls = '', inline = false }) {
  const ref = useRef();
  useEffect(() => { if (!inline) highlightLater(ref.current); }, [src, inline]);
  return inline
    ? html`<span class=${cls} dangerouslySetInnerHTML=${{ __html: renderInline(src) }} />`
    : html`<div ref=${ref} class=${'md ' + cls} dangerouslySetInnerHTML=${{ __html: renderMarkdown(src) }} />`;
}

const hashString = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + s.length; };

export function Code({ code, lang, class: cls = '', copy = false, label = 'Copy code' }) {
  const ref = useRef();
  useEffect(() => { highlightLater(ref.current); }, [code, lang]);
  // key: a new code string gets a fresh <pre>, so the highlighter's markup never mixes with stale text.
  return html`<div class="code-frame" ref=${ref}>
    <pre class=${'code ' + cls} data-lang=${lang || null} key=${`${lang}:${hashString(code || '')}`}><code>${code || ''}</code></pre>
    ${copy && html`<div class="copy"><${CopyButton} text=${code} label=${label} /></div>`}
  </div>`;
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
    return ok;
  }
}

export function CopyButton({ text, label = 'Copy', small = true, children }) {
  const [done, setDone] = useState(false);
  const onClick = async () => {
    const ok = await copyText(typeof text === 'function' ? text() : text);
    if (ok) { setDone(true); setTimeout(() => setDone(false), 1600); } else toast('Copy failed: select the text and copy it manually', 'fail');
  };
  return html`<button type="button" class=${'btn ' + (small ? 'small ' : '') + 'quiet'} onClick=${onClick} aria-label=${children ? null : label}>
    <${Icon} name=${done ? 'check' : 'copy'} size=${14} /> ${children || (done ? 'Copied' : 'Copy')}
  </button>`;
}

// ---------- tabs ----------
/** Accessible tablist: arrow keys move between tabs. `tabs` = [{id, label, count?, disabled?}] */
export function Tabs({ tabs, value, onChange, label, class: cls = '', idPrefix = 'tab' }) {
  const ref = useRef();
  const onKey = (e) => {
    const enabled = tabs.filter((t) => !t.disabled);
    const i = enabled.findIndex((t) => t.id === value);
    let next = null;
    if (e.key === 'ArrowRight') next = enabled[(i + 1) % enabled.length];
    else if (e.key === 'ArrowLeft') next = enabled[(i - 1 + enabled.length) % enabled.length];
    else if (e.key === 'Home') next = enabled[0];
    else if (e.key === 'End') next = enabled[enabled.length - 1];
    if (next) {
      e.preventDefault();
      onChange(next.id);
      requestAnimationFrame(() => ref.current?.querySelector(`[data-tab="${next.id}"]`)?.focus());
    }
  };
  return html`<div class=${'tabs ' + cls} role="tablist" aria-label=${label} ref=${ref} onKeyDown=${onKey}>
    ${tabs.map((t) => html`<button type="button" role="tab" class="tab" data-tab=${t.id} id=${`${idPrefix}-${t.id}`}
      aria-selected=${t.id === value ? 'true' : 'false'} aria-controls=${`${idPrefix}-panel`} tabindex=${t.id === value ? 0 : -1}
      disabled=${t.disabled} onClick=${() => onChange(t.id)}>
      ${t.label}${t.count != null && html` <span class="count">${t.count}</span>`}
    </button>`)}
  </div>`;
}

// ---------- dialog ----------
/** Native modal <dialog>: focus trap, Esc and backdrop close come from the platform. */
export function Dialog({ open, onClose, title, children, footer, wide = false, class: cls = '' }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const onClick = (e) => { if (e.target === ref.current) onClose?.(); };
  return html`<dialog ref=${ref} class=${'dlg ' + (wide ? 'wide ' : '') + cls} onClose=${() => open && onClose?.()} onCancel=${(e) => { e.preventDefault(); onClose?.(); }} onClick=${onClick} aria-labelledby="dlg-title">
    ${open && html`
      <div class="dlg-head"><h2 class="display grow" id="dlg-title">${title}</h2>
        <button type="button" class="icon-btn quiet small" onClick=${onClose} aria-label="Close"><${Icon} name="x" size=${14} /></button></div>
      <div class="dlg-body">${children}</div>
      ${footer && html`<div class="dlg-foot">${footer}</div>`}`}
  </dialog>`;
}

let confirmHost = null;
/** Promise-based confirm dialog: `await confirmDialog({title, body, ok})`. */
export function confirmDialog(opts) {
  return new Promise((resolve) => confirmHost?.({ ...opts, resolve }));
}

export function ConfirmHost() {
  const [req, setReq] = useState(null);
  useEffect(() => { confirmHost = setReq; return () => { confirmHost = null; }; }, []);
  const done = (v) => { req?.resolve(v); setReq(null); };
  return html`<${Dialog} open=${!!req} onClose=${() => done(false)} title=${req?.title || 'Are you sure?'}
    footer=${req && html`<button type="button" class="btn quiet" onClick=${() => done(false)}>${req.cancel || 'Cancel'}</button>
      <button type="button" class=${'btn ' + (req.danger ? 'danger' : 'primary')} onClick=${() => done(true)} autofocus>${req.ok || 'OK'}</button>`}>
    ${req && (typeof req.body === 'string' ? html`<p style="margin:0">${req.body}</p>` : req.body)}
  <//>`;
}

// ---------- popover ----------
/** Button plus panel; closes on Escape, outside click and focus leaving. */
export function Popover({ label, button, children, align = 'right', class: cls = '', buttonClass = 'icon-btn' }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef();
  const btn = useRef();
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return html`<div class="popwrap" ref=${wrap}>
    <button type="button" class=${buttonClass} ref=${btn} aria-expanded=${open ? 'true' : 'false'} aria-label=${label} title=${label} onClick=${() => setOpen(!open)}>${button}</button>
    ${open && html`<div class=${'pop ' + (align === 'left' ? 'left ' : '') + cls} role="dialog" aria-label=${label}>${typeof children === 'function' ? children(() => setOpen(false)) : children}</div>`}
  </div>`;
}

// ---------- toasts ----------
let toastHost = null;
export function toast(message, tone = '') { toastHost?.(message, tone); }

export function Toasts() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let seq = 0;
    toastHost = (message, tone) => {
      const id = ++seq;
      setItems((xs) => [...xs.slice(-3), { id, message, tone }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), tone === 'fail' ? 6000 : 3200);
    };
    return () => { toastHost = null; };
  }, []);
  return html`<div class="toasts" role="status" aria-live="polite">${items.map((t) => html`<div class=${'toast ' + t.tone} key=${t.id}>${t.message}</div>`)}</div>`;
}

// ---------- splitter ----------
/**
 * Draggable separator. `onResize(px)` receives the size of the panel before it (columns: width;
 * rows: height of the panel after it when `invert`). Arrow keys nudge by 24 px.
 */
export function Splitter({ orientation = 'vertical', value, min, max, onResize, label, invert = false }) {
  const ref = useRef();
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback((e) => {
    e.preventDefault();
    const el = ref.current;
    const container = el.parentElement.getBoundingClientRect();
    el.setPointerCapture(e.pointerId);
    setDragging(true);
    const move = (ev) => {
      let px = orientation === 'vertical' ? ev.clientX - container.left : ev.clientY - container.top;
      if (invert) px = (orientation === 'vertical' ? container.width : container.height) - px;
      onResize(Math.max(min, Math.min(max(container), px)));
    };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); setDragging(false); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }, [orientation, min, max, onResize, invert]);
  const onKeyDown = (e) => {
    const grow = orientation === 'vertical' ? { ArrowRight: 24, ArrowLeft: -24 } : { ArrowDown: invert ? -24 : 24, ArrowUp: invert ? 24 : -24 };
    if (grow[e.key] != null) {
      e.preventDefault();
      const container = ref.current.parentElement.getBoundingClientRect();
      onResize(Math.max(min, Math.min(max(container), value + grow[e.key])));
    }
  };
  return html`<div ref=${ref} class=${'splitter ' + (orientation === 'horizontal' ? 'rows ' : '') + (dragging ? 'dragging' : '')} role="separator" tabindex="0"
    aria-orientation=${orientation} aria-label=${label} aria-valuenow=${Math.round(value)} aria-valuemin=${min}
    onPointerDown=${onPointerDown} onKeyDown=${onKeyDown}></div>`;
}

// ---------- small bits ----------
export const Spinner = () => html`<span class="spinner" aria-hidden="true"></span>`;

export function Bar({ value = null, tone = '', label }) {
  const pct = value == null ? null : Math.max(0, Math.min(100, value * 100));
  return html`<div class=${'bar ' + tone + (pct == null ? ' indeterminate' : '')} role="progressbar" aria-label=${label}
    aria-valuemin="0" aria-valuemax="100" aria-valuenow=${pct == null ? null : Math.round(pct)}><i style=${pct == null ? '' : `width:${pct}%`}></i></div>`;
}

export function Seg({ name, value, options, onChange, label }) {
  return html`<div class="seg" role="radiogroup" aria-label=${label}>
    ${options.map((o) => html`<label><input type="radio" name=${name} value=${o.value} checked=${o.value === value} onChange=${() => onChange(o.value)} /><span>${o.label}</span></label>`)}
  </div>`;
}

export const DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
export const DiffTag = ({ d, short = false }) => html`<span class=${'tag diff-' + d}>${short ? { easy: 'Easy', medium: 'Med', hard: 'Hard' }[d] : DIFF_LABEL[d] || d}</span>`;

export const MODE_LABEL = { function: 'Function', stdio: 'Full program', design: 'Class design', sql: 'SQL query' };
export const MODE_SHORT = { function: 'fn', stdio: 'stdin', design: 'class', sql: 'sql' };
export const LANG_LABEL = { cpp: 'C++17', python: 'Python 3', sql: 'SQLite' };
const ACRONYMS = { sql: 'SQL', genai: 'GenAI', dp: 'DP', bfs: 'BFS', dfs: 'DFS', dsu: 'DSU', lru: 'LRU', ml: 'ML', oop: 'OOP', api: 'API', gcd: 'GCD', lca: 'LCA', mst: 'MST', kmp: 'KMP', os: 'OS', dbms: 'DBMS', cn: 'CN', io: 'I/O', ai: 'AI', bst: 'BST', vwap: 'VWAP', fix: 'FIX' };
export const topicLabel = (t) => t.split('-').map((w) => ACRONYMS[w] || w).join(' ').replace(/^[a-z]/, (c) => c.toUpperCase());

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-10-27" → "27 Oct 2026", "2026-10" → "Oct 2026"; anything else unchanged. */
export function fmtDate(d) {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(String(d || ''));
  if (!m) return d || '';
  const [, y, mo, da] = m;
  return [da && String(+da), mo && MONTHS[+mo - 1], y].filter(Boolean).join(' ');
}

/** Time limits read better as "2 s" / "1.5 s" / "600 ms". */
export const fmtLimit = (ms) => (ms == null ? '—' : ms < 1000 ? `${Math.round(ms)} ms` : `${+(ms / 1000).toFixed(ms % 1000 ? 1 : 0)} s`);

export const pad3 = (n) => String(n ?? 0).padStart(3, '0');

export function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400);
  if (d < 30) return `${d} day${d === 1 ? '' : 's'} ago`;
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** True while focus is somewhere that takes typed characters (fields, the code editor). */
export const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest?.('.cm-editor'));

export function useDocumentTitle(title) {
  useEffect(() => { document.title = title ? `${title} · OA Arena` : 'OA Arena'; }, [title]);
}

export function useMedia(query) {
  const [m, setM] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    on();
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}

/** Re-renders every `ms` while `active`. */
export function useTick(ms, active = true) {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setN((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms, active]);
}

export function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = String(m).padStart(2, '0'), ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
