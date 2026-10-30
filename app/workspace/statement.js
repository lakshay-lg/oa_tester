// Left side of the workspace: statement, hints, editorial (behind a reveal), past submissions.
import { html, useEffect, useState } from 'htm/preact';
import { signatureOf } from '../../judge/types.js';
import { cppSignatureLine, pySignatureLine } from '../../judge/starters.js';
import { describeLimit } from '../../judge/limits.js';
import { formatBytes, formatMs } from '../../judge/display.js';
import { deviceFactor } from '../../engines/device.js';
import { VERDICT } from '../../engines/judge.js';
import { getIndex, companyName, loadReference } from '../lib/content.js';
import { href } from '../lib/router.js';
import { progress, markProblem, useStore, listSubmissions } from '../lib/store.js';
import { Tabs, Markdown, Code, Dialog, DiffTag, MODE_LABEL, LANG_LABEL, topicLabel, pad3, timeAgo, confirmDialog, fmtLimit } from '../ui.js';
import { ExampleCard } from './io.js';
import { ProblemNav } from './nav.js';

export const csesUrl = (task) => `https://cses.fi/problemset/task/${task}`;

const CHECKER_TEXT = {
  exact: 'Exact match of the returned value',
  float: 'Numbers may differ by up to 10⁻⁶ (absolute or relative)',
  unordered: 'The returned list may be in any order',
  'unordered-nested': 'Lists may be in any order, inside and out',
  custom: 'A checker accepts any valid answer',
  tokens: 'Tokens compared; spacing and line breaks are ignored',
  lines: 'Line by line; trailing spaces are ignored',
};

function modeLine(meta, sig) {
  if (meta.type === 'sql') return `One SQLite query. Rows are compared ${meta.sql?.ordered ? 'in order' : 'in any order'}; column names ${meta.sql?.checkColumnNames ? 'must match' : 'are not checked'}.`;
  if (meta.mode === 'stdio') return 'Full program: read standard input, print to standard output.';
  if (meta.mode === 'design') return `Implement class ${sig.className}; the judge replays a list of calls and compares every return value.`;
  return `Implement ${sig.name}; the judge calls it once per test.${sig.cppLong === 'long' ? ' In the C++ stub `long` is 64-bit, as on HackerRank.' : ''}`;
}

function signatureText(meta, sig, lang) {
  if (!sig) return null;
  if (meta.mode === 'design') {
    const ms = Object.entries(sig.methods).map(([name, m]) => `  ${name}(${m.params.map((p) => `${p.name}: ${p.type}`).join(', ')}) -> ${m.returns || 'void'}`);
    return `class ${sig.className}(${sig.ctor.params.map((p) => `${p.name}: ${p.type}`).join(', ')})\n${ms.join('\n')}`;
  }
  return lang === 'python' ? pySignatureLine(sig) : cppSignatureLine(sig);
}

function Brief({ P, lang, showSource }) {
  const { meta } = P;
  const sig = meta.type === 'sql' || meta.mode === 'stdio' ? null : signatureOf(meta);
  const lim = describeLimit(meta, meta.type === 'sql' ? 'sql' : lang, deviceFactor());
  const examples = (P.suite.cases || []).filter((c) => c.kind === 'example');
  const cols = getIndex().collections.filter((c) => c.items.some((it) => it.type === 'problem' && it.id === meta.id));
  const sheetRefs = (getIndex().sheets || []).flatMap((sh) => sh.sections.filter((sec) => sec.items.some((it) => it.problem === meta.id)).map((sec) => ({ sh, sec })));
  const sigText = signatureText(meta, sig, lang);
  return html`<div class="stack">
    <${Markdown} src=${P.statement} />
    ${sigText && html`<div class="sig" aria-label="Signature">${sigText}</div>`}
    <dl class="facts">
      <dt class="label">Format</dt><dd><${Markdown} inline src=${modeLine(meta, sig)} /></dd>
      <dt class="label">Limits</dt><dd>${fmtLimit(lim.timeMs)} and ${meta.limits?.memoryMB ?? 256} MB per test here <span class="muted">(${lim.text})</span></dd>
      ${meta.type !== 'sql' && html`<dt class="label">Checking</dt><dd>${CHECKER_TEXT[(meta.checker || {}).type || (meta.mode === 'stdio' ? 'tokens' : 'exact')]}</dd>`}
      ${showSource && meta.source && !meta.cses && html`<dt class="label">Source</dt><dd>${meta.source}</dd>`}
      ${meta.cses && html`<dt class="label">CSES</dt><dd>Task ${meta.cses.task}: <a href=${csesUrl(meta.cses.task)} target="_blank" rel="noopener noreferrer">open it on CSES</a> to run the official tests.
        Export your code with the <span class="nowrap">⤓ button</span> above the editor and upload the file on the task's Submit tab.</dd>`}
      ${(meta.companies?.length || cols.length || sheetRefs.length) ? html`<dt class="label">Seen at</dt><dd class="row">
        ${meta.companies.map((c) => html`<a class="tag" href=${href(`/c/${c}`)}>${companyName(c)}</a>`)}
        ${cols.map((c) => html`<a class="tag" href=${href(`/oa/${c.id}`)}>${c.title}</a>`)}
        ${sheetRefs.map(({ sh, sec }) => html`<a class="tag" href=${href(`/sheets/${sh.id}`)}>${sh.short} · ${sec.title}</a>`)}
      </dd>` : null}
    </dl>
    ${examples.map((t, i) => html`<${ExampleCard} problem=${meta} test=${t} n=${i + 1} />`)}
    ${meta.notes?.length ? html`<div class="callout"><span class="label">About this version</span><ul>${meta.notes.map((n) => html`<li><${Markdown} inline src=${n} /></li>`)}</ul></div>` : null}
  </div>`;
}

function Hints({ meta }) {
  const p = useStore(progress);
  const shown = p.problems[meta.id]?.hints || 0;
  const hints = meta.hints || [];
  if (!hints.length) return html`<p class="muted">This problem has no hints.</p>`;
  return html`<div class="stack">
    <p class="muted small" style="margin:0">Open hints one at a time; each gives away a little more.</p>
    ${hints.slice(0, shown).map((h, i) => html`<div class="hint"><div class="hint-head label">Hint ${i + 1} of ${hints.length}</div><div class="hint-body"><${Markdown} src=${h} /></div></div>`)}
    ${shown < hints.length && html`<div><button type="button" class="btn" onClick=${() => markProblem(meta.id, { hints: shown + 1 })}>Show hint ${shown + 1}</button></div>`}
  </div>`;
}

function Editorial({ P, onLoadCode }) {
  const { meta } = P;
  const p = useStore(progress);
  const seen = !!p.problems[meta.id]?.editorialSeen;
  const langs = meta.type === 'sql' ? ['sql'] : meta.languages || ['cpp', 'python'];
  const [lang, setLang] = useState(langs[0]);
  const [code, setCode] = useState(null);
  useEffect(() => { if (seen) loadReference(meta.id, lang).then(setCode).catch(() => setCode(null)); }, [seen, lang, meta.id]);
  if (!P.editorial && !langs.length) return html`<p class="muted">No editorial yet.</p>`;
  if (!seen) {
    return html`<div class="spoiler">
      <div class="display" style="font-size:18px">The editorial gives the full solution</div>
      <p class="muted" style="margin:0;max-width:46ch">Try the hints first. Once opened, it stays open for this problem.</p>
      <button type="button" class="btn" onClick=${() => markProblem(meta.id, { editorialSeen: true })}>Show the editorial</button>
    </div>`;
  }
  return html`<div class="stack">
    ${meta.complexity && html`<div class="row"><span class="tag">Time ${meta.complexity.time}</span><span class="tag">Space ${meta.complexity.space}</span></div>`}
    ${P.editorial ? html`<${Markdown} src=${P.editorial} />` : html`<p class="muted">No written editorial yet.</p>`}
    <div class="stack tight">
      <div class="row between">
        <span class="label">Reference solution</span>
        ${langs.length > 1 && html`<${Tabs} label="Reference language" idPrefix="ref" value=${lang} onChange=${setLang} tabs=${langs.map((l) => ({ id: l, label: LANG_LABEL[l] }))} />`}
      </div>
      ${code == null ? html`<p class="muted">Loading…</p>` : html`<${Code} code=${code} lang=${lang} copy />`}
      ${code && onLoadCode && html`<div><button type="button" class="btn small quiet" onClick=${async () => {
        if (await confirmDialog({ title: 'Replace your code?', body: 'The editor will show the reference solution. Undo (Ctrl+Z) brings your code back.', ok: 'Replace' })) onLoadCode(lang, code);
      }}>Open in the editor</button></div>`}
    </div>
  </div>`;
}

function Submissions({ meta, refreshKey, onRestore }) {
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  useEffect(() => { listSubmissions(meta.id).then(setRows); }, [meta.id, refreshKey]);
  if (!rows) return html`<p class="muted">Loading…</p>`;
  if (!rows.length) return html`<p class="muted">No submissions yet. Submissions run every test and are saved here, in this browser.</p>`;
  return html`<div class="table-wrap"><table class="table">
    <thead><tr><th scope="col">Verdict</th><th scope="col">Lang</th><th scope="col">Tests</th><th scope="col">Time</th><th scope="col" class="opt-col">Memory</th><th scope="col">When</th></tr></thead>
    <tbody>${rows.map((s) => html`<tr>
      <td><button type="button" class="linklike" onClick=${() => setOpen(s)}><span class=${'tone-' + (VERDICT[s.verdict]?.tone || 'muted')}>${VERDICT[s.verdict]?.label || s.verdict}</span></button>${s.mock && html` <span class="tag">mock</span>`}</td>
      <td class="num">${LANG_LABEL[s.lang] || s.lang}</td>
      <td class="num">${s.passed}/${s.total}</td>
      <td class="num">${formatMs(s.maxTimeMs)}</td>
      <td class="num opt-col">${formatBytes(s.maxMemBytes)}</td>
      <td class="num">${timeAgo(s.at)}</td>
    </tr>`)}</tbody>
  </table>
  <${Dialog} open=${!!open} wide onClose=${() => setOpen(null)} title=${open ? `${VERDICT[open.verdict]?.label || open.verdict} · ${LANG_LABEL[open.lang]} · ${timeAgo(open.at)}` : ''}
    footer=${open && html`<button type="button" class="btn quiet" onClick=${() => setOpen(null)}>Close</button>
      <button type="button" class="btn primary" onClick=${() => { onRestore(open.lang, open.code); setOpen(null); }}>Restore into the editor</button>`}>
    ${open && html`<div class="stack tight">
      ${open.failing && html`<p class="muted small" style="margin:0">Failed on ${open.failing.title || open.failing.id}: ${open.failing.message || ''}</p>`}
      <${Code} code=${open.code} lang=${open.lang} copy />
    </div>`}
  <//>
  </div>`;
}

export function StatementPanel({ P, lang, mock, nav = null, onLoadCode, submissionsKey, tab, setTab, submissionCount, hidden = false }) {
  const { meta } = P;
  const tabs = [
    { id: 'brief', label: 'Problem' },
    ...(mock ? [] : [{ id: 'hints', label: 'Hints', count: (meta.hints || []).length || null }, { id: 'editorial', label: 'Editorial' }]),
    { id: 'submissions', label: 'Submissions', count: submissionCount || null },
  ];
  const current = tabs.some((t) => t.id === tab) ? tab : 'brief';
  return html`<section class=${'panel ws-pane ws-left' + (hidden ? ' off' : '')} aria-label="Problem">
    <div class="problem-head">
      ${nav ? html`<${ProblemNav} nav=${nav} />` : html`<div class="label">N° ${pad3(meta.number)}${meta.source ? ` · ${meta.source}` : ''}</div>`}
      <h1 class="display">${meta.title}</h1>
      <div class="tags">
        ${nav && html`<span class="label pnum" title=${meta.source || ''}>N° ${pad3(meta.number)}</span>`}
        <${DiffTag} d=${meta.difficulty} />
        ${meta.topics.map((t) => html`<a class="tag" href=${href('/problems', { topic: t })}>${topicLabel(t)}</a>`)}
        <span class="tag">${MODE_LABEL[meta.type === 'sql' ? 'sql' : meta.mode]} · ${(meta.type === 'sql' ? ['sql'] : meta.languages || ['cpp', 'python']).map((l) => LANG_LABEL[l]).join(' / ')}</span>
        ${meta.cses && html`<a class="tag accent" href=${csesUrl(meta.cses.task)} target="_blank" rel="noopener noreferrer">CSES ${meta.cses.task} ↗<span class="sr-only"> (opens in a new tab)</span></a>`}
      </div>
    </div>
    <${Tabs} label="Problem sections" idPrefix="st" value=${current} onChange=${setTab} tabs=${tabs} />
    <div class="ws-scroll" id="st-panel" role="tabpanel" aria-labelledby=${`st-${current}`} tabindex="0">
      <div class="problem-body">
        ${current === 'brief' && html`<${Brief} P=${P} lang=${lang} showSource=${!!nav} />`}
        ${current === 'hints' && html`<${Hints} meta=${meta} />`}
        ${current === 'editorial' && html`<${Editorial} P=${P} onLoadCode=${onLoadCode} />`}
        ${current === 'submissions' && html`<${Submissions} meta=${meta} refreshKey=${submissionsKey} onRestore=${onLoadCode} />`}
      </div>
    </div>
  </section>`;
}

