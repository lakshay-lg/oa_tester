// Syntax highlighting with the same Lezer parsers the editor uses. Loaded on demand (it pulls in most of
// CodeMirror), so pages without code blocks never download it.
import { highlightCode, classHighlighter } from '@lezer/highlight';
import { parser as cppParser } from '@lezer/cpp';
import { parser as pyParser } from '@lezer/python';
import { SQLite } from '@codemirror/lang-sql';

const PARSERS = {
  cpp: cppParser, 'c++': cppParser, c: cppParser, cc: cppParser,
  python: pyParser, py: pyParser, python3: pyParser,
  sql: SQLite.language.parser, sqlite: SQLite.language.parser,
};

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Highlighted HTML (spans with tok-* classes) for `code` in `lang`; plain escaped text for unknown languages. */
export function highlight(code, lang) {
  const parser = PARSERS[(lang || '').toLowerCase()];
  if (!parser) return esc(code);
  let out = '';
  try {
    highlightCode(code, parser.parse(code), classHighlighter,
      (text, classes) => { out += classes ? `<span class="${classes}">${esc(text)}</span>` : esc(text); },
      () => { out += '\n'; });
    return out;
  } catch { return esc(code); }
}

/** Highlights every not-yet-highlighted <pre class="code" data-lang> inside `root`. */
export function highlightWithin(root) {
  for (const pre of root.querySelectorAll('pre.code[data-lang]:not([data-hl])')) {
    const code = pre.querySelector('code') || pre;
    pre.setAttribute('data-hl', '');
    if (PARSERS[pre.dataset.lang.toLowerCase()]) code.innerHTML = highlight(code.textContent, pre.dataset.lang);
  }
}
