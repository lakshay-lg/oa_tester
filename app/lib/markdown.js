// Markdown for statements, editorials and MCQ prompts. Code blocks are emitted as escaped text tagged with
// their language; components highlight them afterwards with lib/highlight.js, loaded only when needed.
import { Marked } from 'marked';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const md = new Marked({
  gfm: true,
  renderer: {
    code({ text, lang }) {
      const l = (lang || '').trim().split(/\s+/)[0];
      return `<pre class="code"${l ? ` data-lang="${esc(l)}"` : ''}><code>${esc(text)}</code></pre>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${text}</a>`;
    },
  },
});

export const renderMarkdown = (src) => (src ? md.parse(String(src)) : '');
export const renderInline = (src) => (src ? md.parseInline(String(src)) : '');

let hl = null;
/** Highlights code blocks inside `root` once the highlighter has loaded. */
export function highlightLater(root) {
  if (!root || !root.querySelector('pre.code[data-lang]:not([data-hl])')) return;
  (hl ||= import('./highlight.js')).then((m) => m.highlightWithin(root)).catch(() => {});
}
