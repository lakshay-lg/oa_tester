// Short, human-readable renderings of test inputs and outputs for the UI.
import { stringify } from './json.js';

const LINE_MAX = 400;
const TEXT_MAX = 3000;

export function clip(s, max = LINE_MAX) {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}… (${(s.length - max).toLocaleString('en-US')} more characters)`;
}

const spaced = (v) => stringify(v).replace(/,(?=\S)/g, ', ');

/** Array of {name, text} rows (function/design/sql) or a single text block (stdio). */
export function previewInput(problem, input) {
  if (problem.type === 'sql') {
    return Object.entries(input || {}).map(([table, rows]) => ({
      name: table,
      text: `${rows.length} row${rows.length === 1 ? '' : 's'}${rows.length ? ': ' + clip(rows.slice(0, 6).map(spaced).join('  '), LINE_MAX) + (rows.length > 6 ? ' …' : '') : ''}`,
    }));
  }
  if (problem.mode === 'stdio') return [{ name: null, text: clip(String(input), TEXT_MAX) }];
  if (problem.mode === 'design') return [{ name: 'ops', text: clip(spaced(input.ops)) }, { name: 'args', text: clip(spaced(input.args)) }];
  return problem.signature.params.map((p) => ({ name: p.name, text: clip(spaced(input[p.name])) }));
}

export function previewOutputText(text, max = TEXT_MAX) {
  if (text == null) return '';
  return clip(String(text), max);
}

export const formatBytes = (b) => {
  if (b == null || Number.isNaN(b)) return '—';
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} KB`;
  return `${(b / 1048576).toFixed(b < 10485760 ? 1 : 0)} MB`;
};

export const formatMs = (ms) => {
  if (ms == null || Number.isNaN(ms)) return '—';
  if (ms < 1) return '<1 ms';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s`;
};
