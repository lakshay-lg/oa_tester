// Bottom of the workspace: test cases (examples + your own), the latest run, and the scaling probe.
import { html, useEffect, useState } from 'htm/preact';
import { VERDICT } from '../../engines/judge.js';
import { formatBytes, formatMs } from '../../judge/display.js';
import { Tabs, Icon, Bar, Spinner, LANG_LABEL, fmtLimit } from '../ui.js';
import { InputView, OutputView, CustomEditor, customFromInput, parseCustom } from './io.js';
import { ScalingChart } from './chart.js';
import { parseClang, harnessError } from '../editor/editor.js';
import { rewriteLong } from '../../judge/lp64.js';

const KIND_LABEL = { example: 'example', edge: 'edge', random: 'random', stress: 'stress', scaling: 'scaling', custom: 'custom' };
const PHASE_TEXT = { prepare: 'Preparing tests', engine: 'Starting the engine', compile: 'Compiling', reference: 'Computing expected outputs for your tests', run: 'Running tests' };
const tone = (v) => VERDICT[v]?.tone || 'muted';
const MB = 1048576;

function engineText(e, lang) {
  if (!e) return null;
  const name = LANG_LABEL[lang] || lang;
  if (e.stage === 'download') {
    if (e.cached) return `Loading the ${name} engine from this browser's cache`;
    return `Downloading the ${name} engine (first time only): ${(e.loaded / MB).toFixed(1)} of ${(e.total / MB).toFixed(1)} MB`;
  }
  if (e.stage === 'compile-engine') return 'Preparing the compiler';
  if (e.stage === 'precompile-header') return 'Precompiling <bits/stdc++.h> (once per browser, about 2 s)';
  if (e.stage === 'start-python') return 'Starting Python';
  return `Starting the ${name} engine`;
}

export function Verdict({ v, small = false }) {
  return html`<span class=${'verdict ' + (small ? 'small ' : '') + 'tone-' + tone(v)}>${VERDICT[v]?.label || v}</span>`;
}

function chipLabel(r, t) {
  const kind = KIND_LABEL[r?.kind || t.kind] || '';
  const title = t.title || r?.title || t.id;
  return title.toLowerCase().startsWith(kind) ? title : `${kind} · ${title}`;
}

function TestChips({ tests, results, running, selected, onSelect }) {
  return html`<ul class="tchips" aria-label="Tests">
    ${tests.map((t, i) => {
      const r = results[t.id];
      const cls = r ? (r.verdict === 'AC' ? 'pass' : VERDICT[r.verdict]?.tone === 'warn' ? 'warn' : 'fail') : i === running ? 'running' : '';
      const mark = r ? (r.verdict === 'AC' ? '✓' : '✗') : i === running ? '…' : '·';
      return html`<li><button type="button" class=${'tchip ' + cls} aria-pressed=${selected === t.id ? 'true' : 'false'} disabled=${!r}
        onClick=${() => onSelect(t.id)} title=${r ? `${VERDICT[r.verdict]?.label}${r.timeMs != null ? ' · ' + formatMs(r.timeMs) : ''}` : 'not run'}>
        <span aria-hidden="true">${mark}</span> ${chipLabel(r, t)}${r?.timeMs != null && r.timeMs >= 1 && html` <span class="t">${formatMs(r.timeMs)}</span>`}
        <span class="sr-only">${r ? VERDICT[r.verdict]?.label : i === running ? 'running' : 'not run'}</span>
      </button></li>`;
    })}
  </ul>`;
}

function TestDetail({ problem, r, limits }) {
  if (!r) return null;
  const isFn = problem.type !== 'sql' && problem.mode !== 'stdio';
  const pre = (s) => html`<pre>${s}</pre>`;
  return html`<div class="detail" aria-live="polite">
    <div class="row" style="padding:8px 12px">
      <${Verdict} v=${r.verdict} small />
      <strong>${r.title || r.id}</strong>
      <span class="muted small">${r.kind}${r.note ? ` · ${r.note}` : ''}</span>
      <span class="push mono muted">${r.timeMs != null ? formatMs(r.timeMs) : '—'}${limits ? ` / ${fmtLimit(limits.timeMs)}` : ''}${r.memBytes ? ` · ${formatBytes(r.memBytes)}` : ''}${r.rerun ? ' · re-measured warm' : ''}</span>
    </div>
    ${r.message && html`<div class="callout ${r.verdict === 'AC' ? '' : VERDICT[r.verdict]?.tone === 'warn' ? 'warn' : 'fail'}" style="margin:0 12px 10px">${r.message}</div>`}
    ${r.unchecked && html`<div class="callout" style="margin:0 12px 10px">No expected output: the reference solution could not run this input, so only crashes and time were checked.</div>`}
    <div class="detail-grid">
      ${r.preview && html`<section><div class="label">Input</div>${r.preview.map((row) => html`<pre>${row.name ? html`<span class="muted">${row.name} = </span>` : ''}${row.text}</pre>`)}</section>`}
      ${r.expected != null && html`<section><div class="label">Expected</div>${pre(r.expected)}</section>`}
      ${r.actual != null && html`<section><div class="label">${isFn ? 'Your return value' : 'Your output'}</div>${pre(r.actual || '(empty)')}</section>`}
      ${r.stdout && isFn && html`<section><div class="label">Printed (stdout)</div>${pre(r.stdout)}</section>`}
      ${r.stderr && html`<section><div class="label">stderr</div>${pre(r.stderr)}</section>`}
    </div>
  </div>`;
}

function Diagnostics({ text, lang, onGoto, sigHint, code }) {
  const lines = String(text || '').split('\n');
  const diags = lang === 'cpp' ? parseClang(text) : [];
  return html`<div class="stack tight">
    ${lang === 'cpp' && harnessError(text) && html`<div class="callout warn"><span class="label">Signature mismatch?</span>
      The judge's own code could not call your function. Keep the name, parameter types and return type exactly as given${sigHint ? html`: <code>${sigHint}</code>` : ''}.</div>`}
    ${/exceptions disabled/.test(text || '') && html`<div class="callout warn"><span class="label">No exceptions in the browser</span>The in-browser compiler (clang 8 for WebAssembly) is built without C++ exceptions, so <code>throw</code> and <code>try</code> do not compile here. Use checks and return values instead; real judges accept exceptions.</div>`}
    ${/pb_ds|__gnu_pbds/.test(text || '') && html`<div class="callout warn"><span class="label">No policy-based data structures</span><code>__gnu_pbds</code> (ordered_set) is a GCC extension the browser compiler does not have. A Fenwick tree over compressed values, or <code>std::set</code> plus counts, does the same job.</div>`}
    ${/unknown type name '(thread|mutex|async)'|no member named '(thread|async)'/.test(text || '') && html`<div class="callout warn"><span class="label">No threads</span>The browser build is single-threaded: <code>std::thread</code>, <code>async</code> and mutexes are not available.</div>`}
    ${lang === 'cpp' && /long long/.test(text || '') && code && rewriteLong(code).changed && html`<p class="small muted" style="margin:0"><code>long</code> is compiled as <code>long long</code> here (64-bit, as on Linux judges), so the messages say <code>long long</code> where your code says <code>long</code>.</p>`}
    ${/__arena_(istream|ostream|cin|cout)/.test(text || '') && html`<p class="small muted" style="margin:0">In the browser, <code>cin</code> and <code>cout</code> are faster stand-ins for the standard streams (same behaviour), so messages about them mention <code>__arena_istream</code> / <code>__arena_ostream</code>.</p>`}
    ${diags.length > 0 && html`<div class="row">${diags.slice(0, 8).map((d) => html`<button type="button" class="btn small quiet" onClick=${() => onGoto(d.line)}>line ${d.line}: ${d.message.slice(0, 48)}${d.message.length > 48 ? '…' : ''}</button>`)}</div>`}
    <pre class="diag">${lines.map((l) => html`${l}\n`)}</pre>
  </div>`;
}

const groupByKind = (tests) => {
  const counts = new Map();
  for (const t of tests) counts.set(t.kind, (counts.get(t.kind) || 0) + 1);
  return [...counts];
};

function RunView({ run, probe, onOpenProbe, problem, onGoto, onStop, sigHint, selected, setSelected, nextUp }) {
  const [showAll, setShowAll] = useState(false);
  const s = run.summary;
  const done = run.status === 'done';
  const tests = run.tests || [];
  const results = run.results || {};
  useEffect(() => {
    if (done && s?.failing && !selected) setSelected(s.failing.id);
  }, [done]);
  const sel = selected ? results[selected] : null;
  const total = s?.total ?? tests.length;
  const passed = s ? s.passed : Object.values(results).filter((r) => r.verdict === 'AC').length;
  if (done && s?.verdict === 'CE') {
    return html`<div class="stack" style="padding:12px 14px">
      <div class="row"><${Verdict} v="CE" /><span class="muted small">${run.lang === 'python' ? 'Python could not parse your code' : `clang 8, C++17${s.compileMs ? ` · ${formatMs(s.compileMs)}` : ''}`}</span></div>
      <${Diagnostics} text=${s.message} lang=${run.lang} onGoto=${onGoto} sigHint=${sigHint} code=${run.code} />
    </div>`;
  }
  return html`<div>
    <div class="result-head">
      ${done ? html`<${Verdict} v=${s.verdict} />` : html`<${Spinner} />`}
      <span class="mono muted">${done ? `${passed} / ${total} tests` : `${PHASE_TEXT[run.phase] || 'Working'}${run.phase === 'run' && tests.length ? ` · ${Math.min(tests.length, (run.runningIndex ?? 0) + 1)} of ${tests.length}` : ''}`}
        ${done && run.kind === 'run' ? ' · samples and your tests' : ''}${done && s.aborted ? ' · stopped' : ''}</span>
      ${!done && html`<button type="button" class="btn small quiet push" onClick=${onStop}><${Icon} name="stop" size=${12} /> Stop</button>`}
      ${done && html`<span class="push label">${LANG_LABEL[run.lang]} · ${run.kind === 'submit' ? 'submission' : run.kind === 'probe' ? 'scaling' : 'sample run'}</span>`}
    </div>
    ${!done && run.engine && run.phase === 'engine' && html`<div class="engine-strip"><span>${engineText(run.engine, run.lang)}</span>${run.engine.stage === 'download' && !run.engine.cached ? html`<${Bar} value=${run.engine.total ? run.engine.loaded / run.engine.total : null} label="Download progress" />` : html`<${Bar} label="Starting" />`}</div>`}
    <div class="stack" style="padding:12px 14px">
      ${done && s.verdict !== 'IE' && html`<div class="metrics">
        <div class="metric"><div class="label">Slowest test</div><div class="value">${formatMs(s.maxTimeMs)}</div><div class="sub">limit ${fmtLimit(s.limits?.timeMs)}${s.limits?.device > 1.01 ? ` (×${s.limits.device} device)` : ''}</div></div>
        <div class="metric"><div class="label">Peak memory</div><div class="value">${s.maxMemBytes ? formatBytes(s.maxMemBytes) : '—'}</div><div class="sub">limit ${s.limits?.memoryMB} MB${run.lang === 'python' && !s.maxMemBytes ? ' · measured on Accepted' : ''}</div></div>
        ${s.compileMs != null && html`<div class="metric"><div class="label">Compile</div><div class="value">${formatMs(s.compileMs)}</div><div class="sub">${run.compiled?.cached ? 'cached build' : 'clang 8 · -O2'}</div></div>`}
        ${probe && run.kind === 'submit' ? html`<div class="metric"><div class="label">Scaling</div>
            <div class="value">${probe.status === 'done' ? probe.summary?.complexity?.time?.label || '—' : html`<${Spinner} />`}</div>
            <div class="sub">${probe.status === 'done' ? html`<button type="button" class="linklike" onClick=${onOpenProbe}>${{ matches: 'matches the expected', close: 'close to the expected', slower: 'slower than expected' }[probe.summary?.complexity?.timeVsExpected] || 'see the probe'}</button>` : 'measuring…'}</div></div>`
          : html`<div class="metric"><div class="label">Wall time</div><div class="value">${formatMs(s.totalMs)}</div><div class="sub">whole run</div></div>`}
      </div>`}
      ${done && run.kind === 'submit' && s.verdict === 'AC' && nextUp && html`<div class="next-up">
        <span class="small"><span class="label">Up next</span> in ${nextUp.list}</span>
        <a class="btn small primary" href=${nextUp.href}>${nextUp.title} <${Icon} name="right" size=${12} /></a>
      </div>`}
      ${done && s.verdict === 'IE' && html`<div class="callout warn"><span class="label">Judge error</span>${s.message || 'Something went wrong inside the judge.'}</div>`}
      ${done && run.kind === 'run' && s.verdict === 'AC' && html`<p class="small muted" style="margin:0">Samples pass. <strong>Submit</strong> runs every hidden test: edge cases, random cases checked against a brute force, and maximum-size stress tests.</p>`}
      ${tests.length > 0 && (done && s.verdict === 'AC' && tests.length > 12 && !showAll
        ? html`<div class="row"><ul class="tchips" aria-label="Tests by kind">${groupByKind(tests).map(([kind, n]) => html`<li><span class="tchip pass"><span aria-hidden="true">✓</span> ${kind} ×${n}</span></li>`)}</ul>
            <button type="button" class="linklike small" onClick=${() => setShowAll(true)}>show each test</button></div>`
        : html`<${TestChips} tests=${tests} results=${results} running=${done ? null : run.runningIndex} selected=${selected} onSelect=${setSelected} />`)}
      ${sel && html`<${TestDetail} problem=${problem} r=${sel} limits=${s?.limits} />`}
      ${done && s.verdict === 'SO' && html`<p class="small muted" style="margin:0">“Stack limit” is a browser limit, not a wrong answer: real judges usually allow much deeper recursion.</p>`}
      ${run.compiled?.warnings && html`<details class="disclosure"><summary class="label">Compiler warnings</summary><pre class="diag">${run.compiled.warnings}</pre></details>`}
    </div>
  </div>`;
}

function ProbeView({ probe, problem, onProbe, canProbe, busy, lang }) {
  const expected = problem.complexity?.time;
  if (!canProbe) return html`<div class="empty small">This problem has no scaling sizes, so the probe is not available.</div>`;
  const intro = html`<p class="small muted" style="margin:0;max-width:70ch">The probe runs your solution on the same generator at growing sizes, twice each, and fits the times on a log-log scale to name the growth rate. It catches an O(n²) solution that still passes small tests.</p>`;
  if (!probe) {
    return html`<div class="stack" style="padding:12px 14px">${intro}
      <div><button type="button" class="btn" disabled=${busy} onClick=${onProbe}><${Icon} name="chart" size=${14} /> Measure scaling</button></div></div>`;
  }
  const s = probe.summary;
  if (probe.status !== 'done') {
    return html`<div class="stack" style="padding:12px 14px"><div class="row"><${Spinner} /><span class="mono muted">Measuring ${LANG_LABEL[lang]} at ${probe.tests?.length || '…'} sizes${probe.runningIndex != null ? ` · ${probe.runningIndex + 1}` : ''}</span></div></div>`;
  }
  if (s.verdict === 'CE') return html`<div class="callout fail" style="margin:12px 14px">The code does not compile; fix it and measure again.</div>`;
  const c = s.complexity;
  const vs = c?.timeVsExpected;
  const vsText = { matches: 'matches the expected complexity', close: 'one step above the expected complexity: fine for most limits, check the constant factor', slower: 'grows faster than the expected complexity: likely to time out on the largest tests' }[vs];
  return html`<div class="stack" style="padding:12px 14px">
    <div class="metrics">
      <div class="metric"><div class="label">Measured</div><div class="value">${c?.time?.label || '—'}</div><div class="sub">${c?.time?.slope != null ? `log-log slope ${c.time.slope}` : c?.time?.reason || ''}</div></div>
      <div class="metric"><div class="label">Expected</div><div class="value">${expected || '—'}</div><div class="sub">${vs ? html`<span class=${vs === 'slower' ? 'tone-fail' : vs === 'close' ? 'tone-warn' : 'tone-pass'}>${vs}</span>` : 'from the editorial'}</div></div>
      <div class="metric"><div class="label">Memory growth</div><div class="value">${c?.memory?.label || '—'}</div><div class="sub">${c?.memory?.label ? `input included · editorial: ${problem.complexity?.space || '—'} extra` : 'too small to fit'}</div></div>
    </div>
    ${vsText && html`<p class="small" style="margin:0">The measured growth ${vsText}.</p>`}
    ${c && html`<div class="probe-grid">
      <figure class="probe-chart"><${ScalingChart} points=${c.points} expected=${expected} fitted=${c.time?.label} />
        <figcaption class="small muted">Time against n on log scales. Dotted green: the expected class; dashed grey: a slower class, for comparison.</figcaption></figure>
      <div class="table-wrap"><table class="table"><thead><tr><th scope="col">n</th><th scope="col">Time</th><th scope="col">Memory</th><th scope="col">Result</th></tr></thead>
        <tbody>${c.points.map((p) => html`<tr><td class="num">${p.n?.toLocaleString('en-US')}</td><td class="num">${formatMs(p.ms)}</td><td class="num">${formatBytes(p.mem)}</td><td><${Verdict} v=${p.verdict} small /></td></tr>`)}</tbody></table></div>
    </div>`}
    <div><button type="button" class="btn small quiet" disabled=${busy} onClick=${onProbe}>Measure again</button></div>
  </div>`;
}

function TestsView({ problem, examples, customs, setCustoms, errors }) {
  const [sel, setSel] = useState(examples[0] ? `ex:0` : customs[0]?.id || null);
  const cur = sel?.startsWith('ex:') ? { ex: examples[+sel.slice(3)] } : { custom: customs.find((c) => c.id === sel) };
  useEffect(() => { if (!cur.ex && !cur.custom) setSel(examples[0] ? 'ex:0' : customs[0]?.id || null); }, [customs.length]);
  const add = () => {
    const base = cur.ex?.input ?? (cur.custom ? parseCustom(problem, cur.custom).input : examples[0]?.input);
    const t = customFromInput(problem, base ?? null, `Custom ${customs.length + 1}`);
    setCustoms([...customs, t]);
    setSel(t.id);
  };
  const update = (t) => setCustoms(customs.map((c) => (c.id === t.id ? t : c)));
  const del = (id) => setCustoms(customs.filter((c) => c.id !== id));
  return html`<div class="stack" style="padding:12px 14px">
    <div class="case-tabs" role="tablist" aria-label="Test cases">
      ${examples.map((e, i) => html`<button type="button" role="tab" class="case-tab" aria-selected=${sel === `ex:${i}` ? 'true' : 'false'} onClick=${() => setSel(`ex:${i}`)}>Example ${i + 1}</button>`)}
      ${customs.map((c) => html`<button type="button" role="tab" class="case-tab" aria-selected=${sel === c.id ? 'true' : 'false'} onClick=${() => setSel(c.id)}>
        ${errors[c.id] ? html`<span class="tone-fail" aria-label="has an error">!</span>` : ''}${c.title}</button>`)}
      <button type="button" class="case-tab" onClick=${add} disabled=${customs.length >= 8} aria-label="Add a custom test"><${Icon} name="plus" size=${12} /> Add test</button>
    </div>
    ${cur.ex && html`<div class="case-view">
      <div><div class="label">Input</div><${InputView} problem=${problem} input=${cur.ex.input} /></div>
      <div><div class="label">Expected</div><${OutputView} problem=${problem} output=${cur.ex.output} /></div>
    </div>`}
    ${cur.custom && html`<div class="stack tight">
      <div class="row">
        <input class="input" aria-label="Test name" value=${cur.custom.title} onInput=${(e) => update({ ...cur.custom, title: e.currentTarget.value })} style="max-width:220px" />
        <button type="button" class="btn small quiet push" onClick=${() => del(cur.custom.id)}><${Icon} name="trash" size=${13} /> Delete</button>
      </div>
      <${CustomEditor} problem=${problem} test=${cur.custom} onChange=${update} error=${errors[cur.custom.id]} />
      ${errors[cur.custom.id] && html`<div class="field-error" role="alert">${errors[cur.custom.id].error}</div>`}
    </div>`}
    <p class="small muted" style="margin:0">${problem.type === 'sql' ? 'Rows are JSON arrays in column order. ' : problem.mode === 'stdio' ? 'Type the exact text your program will read. ' : 'Values are JSON: arrays in [ ], strings in double quotes. '}<strong>Run</strong> checks the examples and your tests; expected outputs for your tests come from the reference solution.</p>
  </div>`;
}

export function ConsolePanel(props) {
  const { problem, tab, setTab, run, probe, examples, customs, setCustoms, customErrors, onGoto, onStop, onProbe, canProbe, busy, sigHint, lang, collapsed, onToggle, hidden = false, nextUp = null } = props;
  const [selected, setSelected] = useState(null);
  useEffect(() => setSelected(null), [run?.startedAt]);
  const tabs = [
    { id: 'tests', label: 'Test cases', count: examples.length + customs.length },
    { id: 'result', label: 'Result' },
    { id: 'probe', label: 'Scaling' },
  ];
  return html`<section class=${'panel console-panel' + (hidden ? ' ws-pane off' : '')} aria-label="Tests and results">
    <div class="row" style="gap:0;flex-wrap:nowrap;border-bottom:1px solid var(--rule)">
      <${Tabs} label="Console" idPrefix="con" value=${tab} onChange=${(t) => { setTab(t); if (collapsed) onToggle(); }} tabs=${tabs} class="grow" />
      ${onToggle && html`<button type="button" class="icon-btn quiet small" style="margin:0 6px;flex:none" onClick=${onToggle} aria-label=${collapsed ? 'Expand the console' : 'Collapse the console'}><${Icon} name=${collapsed ? 'up' : 'down'} size=${14} /></button>`}
    </div>
    ${!collapsed && html`<div class="console-body" id="con-panel" role="tabpanel" aria-labelledby=${`con-${tab}`}>
      ${tab === 'tests' && html`<${TestsView} problem=${problem} examples=${examples} customs=${customs} setCustoms=${setCustoms} errors=${customErrors} />`}
      ${tab === 'result' && (run ? html`<${RunView} run=${run} probe=${probe} onOpenProbe=${() => setTab('probe')} problem=${problem} onGoto=${onGoto} onStop=${onStop} sigHint=${sigHint} selected=${selected} setSelected=${setSelected} nextUp=${nextUp} />`
        : html`<div class="empty small"><strong>Run</strong> (Ctrl+') checks the examples and your own tests. <strong>Submit</strong> (Ctrl+Enter) runs every hidden test.</div>`)}
      ${tab === 'probe' && html`<${ProbeView} probe=${probe} problem=${problem} onProbe=${onProbe} canProbe=${canProbe} busy=${busy} lang=${lang} />`}
    </div>`}
  </section>`;
}

