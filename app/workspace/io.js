// Showing and editing test inputs: examples in the statement, custom tests in the console.
import { html } from 'htm/preact';
import { parse, stringify } from '../../judge/json.js';
import { signatureOf, checkValue } from '../../judge/types.js';
import { encodeInput } from '../../judge/tests.js';
import { previewInput } from '../../judge/display.js';
import { Markdown } from '../ui.js';

export const show = (v) => (typeof v === 'string' ? JSON.stringify(v) : stringify(v).replace(/,(?=\S)/g, ', '));
const clipText = (s, n = 1200) => (s.length > n ? s.slice(0, n) + ` … (${(s.length - n).toLocaleString('en-US')} more characters)` : s);

export function SqlTable({ columns, rows, caption, max = 50 }) {
  const shown = rows.slice(0, max);
  return html`<div class="sql-wrap"><table class="sql-table">
    ${caption && html`<caption class="label" style="text-align:left;padding:4px 0">${caption}</caption>`}
    <thead><tr>${columns.map((c) => html`<th scope="col">${c}</th>`)}</tr></thead>
    <tbody>
      ${shown.map((r) => html`<tr>${r.map((v) => html`<td>${v === null ? html`<span class="muted">NULL</span>` : String(v)}</td>`)}</tr>`)}
      ${!rows.length && html`<tr><td colspan=${columns.length} class="muted">(no rows)</td></tr>`}
      ${rows.length > max && html`<tr><td colspan=${columns.length} class="muted">… ${rows.length - max} more rows</td></tr>`}
    </tbody>
  </table></div>`;
}

const tableColumns = (problem, name) => (problem.sql?.tables?.[name] || []).map((c) => (Array.isArray(c) ? c[0] : c));

/** Input of one test as readable rows. */
export function InputView({ problem, input }) {
  if (problem.type === 'sql') {
    return html`<div class="stack tight">${Object.entries(input || {}).map(([name, rows]) => html`<${SqlTable} caption=${name} columns=${tableColumns(problem, name)} rows=${rows} />`)}</div>`;
  }
  if (problem.mode === 'stdio') return html`<div class="io">${clipText(String(input))}</div>`;
  if (problem.mode === 'design') {
    return html`<div class="io"><div><span class="k">ops</span> = ${clipText(show(input.ops), 600)}</div><div><span class="k">args</span> = ${clipText(show(input.args), 600)}</div></div>`;
  }
  return html`<div class="io">${problem.signature.params.map((p) => html`<div><span class="k">${p.name}</span> = ${clipText(show(input[p.name]), 600)}</div>`)}</div>`;
}

export function OutputView({ problem, output }) {
  if (output === undefined) return html`<div class="io muted">(filled in by the build)</div>`;
  if (problem.type === 'sql') return html`<${SqlTable} columns=${output.columns} rows=${output.rows} />`;
  if (problem.mode === 'stdio') return html`<div class="io">${clipText(String(output))}</div>`;
  return html`<div class="io">${clipText(show(output))}</div>`;
}

export function ExampleCard({ problem, test, n }) {
  return html`<div class="example">
    <div class="example-head label"><span>${test.title || `Example ${n}`}</span><span>visible</span></div>
    <div class="example-grid">
      <div><div class="label">Input</div><${InputView} problem=${problem} input=${test.input} /></div>
      <div><div class="label">Output</div><${OutputView} problem=${problem} output=${test.output} /></div>
    </div>
    ${test.explanation && html`<div class="example-note"><${Markdown} src=${test.explanation} class="wide" /></div>`}
  </div>`;
}

// ---------- custom tests ----------
// A custom test is stored as editable text: {id, title, fields: {name: jsonText}} | {id, title, stdin} | {id, title, tables: {name: jsonText}}

let seq = 0;
export const newCustomId = () => `custom-${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Editable copy of an example (or of a blank input). */
export function customFromInput(problem, input, title) {
  const id = newCustomId();
  if (problem.type === 'sql') {
    const tables = {};
    for (const name of Object.keys(problem.sql.tables)) tables[name] = stringify(input?.[name] || []).replace(/\],\[/g, '],\n[');
    return { id, title, tables };
  }
  if (problem.mode === 'stdio') return { id, title, stdin: input == null ? '' : String(input) };
  if (problem.mode === 'design') return { id, title, fields: { ops: input ? stringify(input.ops) : '[]', args: input ? stringify(input.args) : '[]' } };
  const fields = {};
  for (const p of problem.signature.params) fields[p.name] = input ? stringify(input[p.name]) : '';
  return { id, title, fields };
}

/** Parses an edited custom test. Returns {input} or {error, field}. */
export function parseCustom(problem, t) {
  try {
    if (problem.type === 'sql') {
      const input = {};
      for (const [name, cols] of Object.entries(problem.sql.tables)) {
        let rows;
        try { rows = parse(t.tables?.[name] || '[]'); } catch (e) { return { error: `${name}: not valid JSON (${e.message})`, field: name }; }
        if (!Array.isArray(rows) || rows.some((r) => !Array.isArray(r) || r.length !== cols.length)) return { error: `${name}: write rows as [[${cols.map((c) => (Array.isArray(c) ? c[0] : c)).join(', ')}], ...]`, field: name };
        input[name] = rows;
      }
      return { input };
    }
    if (problem.mode === 'stdio') {
      const s = t.stdin ?? '';
      return { input: s.endsWith('\n') || !s ? s : s + '\n' };
    }
    if (problem.mode === 'design') {
      let ops, args;
      try { ops = parse(t.fields.ops); } catch (e) { return { error: `ops: not valid JSON (${e.message})`, field: 'ops' }; }
      try { args = parse(t.fields.args); } catch (e) { return { error: `args: not valid JSON (${e.message})`, field: 'args' }; }
      const sig = signatureOf(problem);
      if (!Array.isArray(ops) || !ops.length || ops[0] !== sig.className) return { error: `ops must start with "${sig.className}"`, field: 'ops' };
      if (!Array.isArray(args) || args.length !== ops.length) return { error: 'args needs one array per op', field: 'args' };
      for (let i = 1; i < ops.length; i++) if (!sig.methods[ops[i]]) return { error: `ops[${i}]: "${ops[i]}" is not a method of ${sig.className}`, field: 'ops' };
      return { input: { ops, args } };
    }
    const sig = signatureOf(problem);
    const input = {};
    for (const p of sig.params) {
      let v;
      const raw = t.fields?.[p.name] ?? '';
      if (!raw.trim()) return { error: `${p.name}: empty`, field: p.name };
      try { v = parse(raw); } catch (e) { return { error: `${p.name}: not valid JSON (${e.message})`, field: p.name }; }
      const bad = checkValue(p.t, v, p.name);
      if (bad) return { error: bad, field: p.name };
      input[p.name] = v;
    }
    return { input };
  } catch (e) {
    return { error: String(e.message || e) };
  }
}

/** The shape runJudge wants for a custom test. */
export function customToRunnable(problem, t, input) {
  return problem.type === 'sql'
    ? { id: t.id, title: t.title, data: input, stdin: null, preview: previewInput(problem, input) }
    : { id: t.id, title: t.title, stdin: encodeInput(problem, input), preview: previewInput(problem, input) };
}

export function CustomEditor({ problem, test, onChange, error }) {
  const set = (patch) => onChange({ ...test, ...patch });
  if (problem.type === 'sql') {
    return html`<div class="stack tight">${Object.entries(problem.sql.tables).map(([name, cols]) => html`<label class="field">
      <span class="label">${name} rows · [${cols.map((c) => (Array.isArray(c) ? c[0] : c)).join(', ')}]</span>
      <textarea class="textarea" rows="5" spellcheck="false" aria-invalid=${error?.field === name ? 'true' : 'false'}
        value=${test.tables?.[name] ?? '[]'} onInput=${(e) => set({ tables: { ...test.tables, [name]: e.currentTarget.value } })}></textarea>
    </label>`)}</div>`;
  }
  if (problem.mode === 'stdio') {
    return html`<label class="field"><span class="label">stdin</span>
      <textarea class="textarea" rows="6" spellcheck="false" value=${test.stdin} onInput=${(e) => set({ stdin: e.currentTarget.value })}></textarea></label>`;
  }
  const names = problem.mode === 'design' ? ['ops', 'args'] : problem.signature.params.map((p) => p.name);
  const types = problem.mode === 'design' ? { ops: 'string[]', args: 'any[][]' } : Object.fromEntries(problem.signature.params.map((p) => [p.name, p.type]));
  return html`<div class="stack tight">${names.map((name) => html`<label class="field">
    <span class="label">${name} <span class="muted">· ${types[name]}</span></span>
    <textarea class="textarea" rows=${Math.min(6, Math.max(1, Math.ceil((test.fields[name] || '').length / 70)))} spellcheck="false"
      aria-invalid=${error?.field === name ? 'true' : 'false'} value=${test.fields[name]} onInput=${(e) => set({ fields: { ...test.fields, [name]: e.currentTarget.value } })}></textarea>
  </label>`)}</div>`;
}
