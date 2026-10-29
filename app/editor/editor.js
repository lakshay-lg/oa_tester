// CodeMirror 6 editor for the workspace: language per tab, theme from CSS variables, curated
// completions, compile-error diagnostics, optional vim keys.
import { EditorState, Compartment, Prec } from '@codemirror/state';
import {
  EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor,
  rectangularSelection, crosshairCursor, highlightSpecialChars, placeholder,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentOnInput, bracketMatching, foldGutter, foldKeymap, syntaxHighlighting, indentUnit } from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap } from '@codemirror/autocomplete';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { setDiagnostics, lintGutter } from '@codemirror/lint';
import { classHighlighter } from '@lezer/highlight';
import { cpp, cppLanguage } from '@codemirror/lang-cpp';
import { python, pythonLanguage } from '@codemirror/lang-python';
import { sql, SQLite } from '@codemirror/lang-sql';
import { cppCompletionSource, pyCompletionSource } from './completions.js';

const theme = (dark) => EditorView.theme({
  '&': { height: '100%', color: 'var(--code-ink)', backgroundColor: 'var(--code-bg)', fontSize: 'var(--editor-fs, 14px)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', fontStretch: 'var(--mono-stretch)', lineHeight: '1.6' },
  '.cm-content': { caretColor: 'var(--code-cursor)', padding: '10px 0 40px' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--code-cursor)', borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': { backgroundColor: 'var(--code-sel) !important' },
  '.cm-activeLine': { backgroundColor: 'var(--code-line)' },
  '.cm-gutters': { backgroundColor: 'var(--code-bg)', color: 'var(--code-muted)', border: 'none', borderRight: '1px solid var(--code-rule)' },
  '.cm-activeLineGutter': { backgroundColor: 'var(--code-line)', color: 'var(--code-ink)' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 12px', minWidth: '34px' },
  '.cm-foldGutter .cm-gutterElement': { padding: '0 4px', cursor: 'pointer' },
  '.cm-foldPlaceholder': { backgroundColor: 'transparent', border: '1px solid var(--code-rule)', color: 'var(--code-muted)', padding: '0 6px' },
  '.cm-matchingBracket': { backgroundColor: 'var(--code-sel)', outline: '1px solid var(--code-muted)' },
  '.cm-nonmatchingBracket': { color: 'var(--fail)' },
  '.cm-selectionMatch': { backgroundColor: 'var(--code-line)', outline: '1px solid var(--code-rule)' },
  '.cm-searchMatch': { backgroundColor: 'var(--warn-soft)', outline: '1px solid var(--warn)' },
  '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: 'var(--code-sel)' },
  '.cm-placeholder': { color: 'var(--code-muted)' },
  '.cm-tooltip': { backgroundColor: 'var(--panel)', color: 'var(--ink)', border: '1px solid var(--panel-border)', borderRadius: 'var(--radius-sm)', boxShadow: '0 10px 30px rgb(0 0 0 / .2)', overflow: 'hidden' },
  '.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-mono)', fontStretch: 'var(--mono-stretch)', fontSize: '12.5px', maxHeight: '15em' },
  '.cm-tooltip-autocomplete > ul > li': { padding: '3px 10px 3px 6px', lineHeight: '1.6' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--accent-fill)', color: 'var(--on-accent)' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected] .cm-completionDetail': { color: 'inherit', opacity: '0.8' },
  '.cm-completionDetail': { color: 'var(--muted)', fontStyle: 'normal', marginLeft: '10px' },
  '.cm-completionMatchedText': { textDecoration: 'none', fontWeight: '800' },
  '.cm-completionIcon': { opacity: '0.7', width: '1.4em' },
  '.cm-tooltip.cm-completionInfo': { padding: '8px 10px', maxWidth: '340px', fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.45' },
  '.cm-panels': { backgroundColor: 'var(--panel)', color: 'var(--ink)', fontFamily: 'var(--font-body)' },
  '.cm-panels.cm-panels-top': { borderBottom: '1px solid var(--rule)' },
  '.cm-panels.cm-panels-bottom': { borderTop: '1px solid var(--rule)' },
  '.cm-panel.cm-search': { padding: '6px 8px', fontSize: '13px' },
  '.cm-panel.cm-search label': { fontSize: '13px' },
  '.cm-textfield': { backgroundColor: 'var(--panel)', color: 'var(--ink)', border: '1px solid var(--rule)', borderRadius: 'var(--radius-sm)', padding: '3px 6px', fontSize: '13px' },
  '.cm-button': { backgroundImage: 'none', backgroundColor: 'transparent', color: 'var(--ink)', border: '1px solid var(--strong)', borderRadius: 'var(--radius-sm)', padding: '2px 8px', fontSize: '12.5px' },
  '.cm-panel.cm-search [name=close]': { color: 'var(--muted)' },
  '.cm-diagnostic': { padding: '4px 8px', fontFamily: 'var(--font-mono)', fontSize: '12px', whiteSpace: 'pre-wrap' },
  '.cm-diagnostic-error': { borderLeft: '3px solid var(--fail)' },
  '.cm-diagnostic-warning': { borderLeft: '3px solid var(--warn)' },
  '.cm-lintRange-error': { backgroundImage: 'none', textDecoration: 'underline wavy var(--fail)', textUnderlineOffset: '3px' },
  '.cm-lintRange-warning': { backgroundImage: 'none', textDecoration: 'underline wavy var(--warn)', textUnderlineOffset: '3px' },
  '.cm-lint-marker-error': { content: 'none' },
  '.cm-gutter-lint': { width: '10px' },
  '.cm-fat-cursor': { background: 'var(--code-cursor) !important', color: 'var(--code-bg) !important' },
  '&:not(.cm-focused) .cm-fat-cursor': { background: 'none !important', outline: '1px solid var(--code-cursor)', color: 'transparent !important' },
  '.cm-vim-panel': { padding: '2px 8px', fontFamily: 'var(--font-mono)', fontSize: '12.5px' },
  '.cm-vim-panel input': { color: 'var(--ink)', backgroundColor: 'transparent', border: 'none', outline: 'none', fontFamily: 'inherit' },
}, { dark });

/** True when the theme's code background is dark (Editorial light uses a dark editor). */
function codeIsDark() {
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--code-bg').trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return document.documentElement.dataset.theme === 'dark';
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
}

function languageFor(lang, schema) {
  if (lang === 'cpp') return [cpp(), cppLanguage.data.of({ autocomplete: cppCompletionSource })];
  if (lang === 'python') return [python(), pythonLanguage.data.of({ autocomplete: pyCompletionSource })];
  if (lang === 'sql') return sql({ dialect: SQLite, schema: schema || {}, upperCaseKeywords: true });
  return [];
}

let vimModule = null;
const loadVim = () => (vimModule ||= import('@replit/codemirror-vim'));

export class CodeEditor {
  /**
   * @param {HTMLElement} parent
   * @param {{doc: string, lang: string, schema?: object, settings: object, onChange?: (doc: string) => void,
   *          onRun?: () => void, onSubmit?: () => void, label?: string}} o
   */
  constructor(parent, o) {
    this.o = o;
    this.c = { lang: new Compartment(), theme: new Compartment(), tab: new Compartment(), wrap: new Compartment(), complete: new Compartment(), brackets: new Compartment(), vim: new Compartment() };
    this.view = new EditorView({ parent, state: this.makeState(o.doc, o.lang, o.schema) });
    parent.style.setProperty('--editor-fs', `${o.settings.fontSize || 14}px`);
    this.parent = parent;
    if (o.settings.vim) this.setVim(true);
  }

  makeState(doc, lang, schema) {
    const s = this.o.settings;
    const keys = [
      { key: 'Mod-Enter', run: () => { this.o.onSubmit?.(); return true; } },
      { key: "Mod-'", run: () => { this.o.onRun?.(); return true; } },
      { key: 'Mod-s', run: () => { this.o.onSave?.(); return true; } },
    ];
    return EditorState.create({
      doc,
      extensions: [
        this.c.vim.of([]),
        Prec.highest(keymap.of(keys)),
        lineNumbers(), foldGutter(), lintGutter(), highlightActiveLineGutter(), highlightSpecialChars(), history(), drawSelection(), dropCursor(),
        EditorState.allowMultipleSelections.of(true), indentOnInput(), syntaxHighlighting(classHighlighter), bracketMatching(),
        rectangularSelection(), crosshairCursor(), highlightActiveLine(), highlightSelectionMatches(),
        this.c.brackets.of(s.closeBrackets === false ? [] : closeBrackets()),
        this.c.complete.of(s.autocomplete === false ? [] : autocompletion({ activateOnTyping: true, icons: true })),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab]),
        this.c.lang.of(languageFor(lang, schema)),
        this.c.theme.of(theme(codeIsDark())),
        this.c.tab.of([EditorState.tabSize.of(s.tabSize || 4), indentUnit.of(' '.repeat(s.tabSize || 4))]),
        this.c.wrap.of(s.wrap ? EditorView.lineWrapping : []),
        placeholder(lang === 'sql' ? 'Write a SQLite query…' : 'Write your solution…'),
        EditorView.contentAttributes.of({ 'aria-label': this.o.label || 'Code editor' }),
        EditorView.updateListener.of((u) => { if (u.docChanged) this.o.onChange?.(u.state.doc.toString()); }),
      ],
    });
  }

  get doc() { return this.view.state.doc.toString(); }

  /** Replaces the document and starts a fresh undo history (used when switching problem or language). */
  reset(doc, lang = this.o.lang, schema = this.o.schema) {
    this.o.lang = lang;
    this.o.schema = schema;
    this.view.setState(this.makeState(doc, lang, schema));
    if (this.o.settings.vim) this.setVim(true);
  }

  /** Replaces the text but keeps undo history, so "load reference" or "reset" can be undone. */
  replace(doc) {
    this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: doc } });
  }

  configure(settings) {
    const prev = this.o.settings;
    this.o.settings = settings;
    const effects = [];
    if (prev.tabSize !== settings.tabSize) effects.push(this.c.tab.reconfigure([EditorState.tabSize.of(settings.tabSize), indentUnit.of(' '.repeat(settings.tabSize))]));
    if (prev.wrap !== settings.wrap) effects.push(this.c.wrap.reconfigure(settings.wrap ? EditorView.lineWrapping : []));
    if (prev.autocomplete !== settings.autocomplete) effects.push(this.c.complete.reconfigure(settings.autocomplete ? autocompletion({ activateOnTyping: true, icons: true }) : []));
    if (prev.closeBrackets !== settings.closeBrackets) effects.push(this.c.brackets.reconfigure(settings.closeBrackets ? closeBrackets() : []));
    if (effects.length) this.view.dispatch({ effects });
    this.parent.style.setProperty('--editor-fs', `${settings.fontSize || 14}px`);
    if (prev.vim !== settings.vim) this.setVim(settings.vim);
    this.view.requestMeasure();
  }

  async setVim(on) {
    if (!on) { this.view.dispatch({ effects: this.c.vim.reconfigure([]) }); return; }
    const { vim } = await loadVim();
    if (this.o.settings.vim) this.view.dispatch({ effects: this.c.vim.reconfigure(vim({ status: true })) });
  }

  refreshTheme() { this.view.dispatch({ effects: this.c.theme.reconfigure(theme(codeIsDark())) }); }

  /** @param {Array<{line: number, col?: number, endLine?: number, severity: 'error'|'warning'|'info', message: string}>} list */
  setDiagnostics(list) {
    const doc = this.view.state.doc;
    const diags = [];
    for (const d of list || []) {
      if (!d.line || d.line < 1 || d.line > doc.lines) continue;
      const line = doc.line(d.line);
      const from = Math.min(line.to, line.from + Math.max(0, (d.col || 1) - 1));
      let to = line.to;
      if (d.col) { const m = /^[\w$]+|^\S/.exec(doc.sliceString(from, line.to)); to = m ? from + m[0].length : Math.min(line.to, from + 1); }
      diags.push({ from: d.col ? from : line.from, to: Math.max(to, (d.col ? from : line.from) + (line.length ? 1 : 0)), severity: d.severity || 'error', message: d.message, source: d.source });
    }
    this.view.dispatch(setDiagnostics(this.view.state, diags));
  }

  goto(line) {
    const doc = this.view.state.doc;
    const l = doc.line(Math.max(1, Math.min(doc.lines, line)));
    this.view.dispatch({ selection: { anchor: l.from }, scrollIntoView: true });
    this.view.focus();
  }

  focus() { this.view.focus(); }
  destroy() { this.view.destroy(); }
}

// ---------- diagnostics from judge messages ----------
const CLANG_LINE = /^solution\.cpp:(\d+):(\d+):\s+(error|warning|fatal error):\s+(.*)$/;

/** Parses clang output into editor diagnostics (errors that point into the user's file). */
export function parseClang(text) {
  const out = [];
  for (const line of String(text || '').split('\n')) {
    const m = CLANG_LINE.exec(line);
    if (m) out.push({ line: +m[1], col: +m[2], severity: m[3] === 'warning' ? 'warning' : 'error', message: m[4], source: 'clang' });
  }
  return out;
}

/** True when clang complained about the judge's harness rather than the user's file (usually a signature mismatch). */
export const harnessError = (text) => /harness\.cpp:\d+:\d+: error/.test(text || '');

/** Python: points at the deepest solution.py frame, with the exception line as the message. */
export function parsePython(text) {
  const s = String(text || '');
  const lines = s.trim().split('\n');
  let line = null;
  for (const l of lines) { const m = /File "solution\.py", line (\d+)/.exec(l); if (m) line = +m[1]; }
  if (line == null) { const m = /line (\d+)/.exec(s); if (m) line = +m[1]; }
  if (line == null) return [];
  const message = lines[lines.length - 1] || 'error';
  return [{ line, severity: 'error', message, source: 'python' }];
}
