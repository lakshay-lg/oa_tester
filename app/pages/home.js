// Start page: what this is, where you left off, progress, and ways in.
import { html } from 'htm/preact';
import { getIndex, problemMeta, mcqMeta } from '../lib/content.js';
import { href } from '../lib/router.js';
import { progress, mcqStats, useStore } from '../lib/store.js';
import { Icon, Bar, useDocumentTitle, timeAgo, pad3 } from '../ui.js';
import { ProblemTable, statusOf } from './problems.js';

function Continue() {
  const prog = useStore(progress);
  const items = (prog.recent || []).map((r) => {
    if (r.type === 'problem') { const m = problemMeta(r.id); return m && { ...r, title: m.title, to: `/p/${m.id}`, meta: `N° ${pad3(m.number)} · ${statusOf(m, prog) === 'solved' ? 'solved' : statusOf(m, prog) === 'attempted' ? 'attempted' : 'opened'}` }; }
    if (r.type === 'mcq') { const m = mcqMeta(r.id); return m && { ...r, title: m.title, to: `/mcq/${m.id}`, meta: `${m.count} MCQs` }; }
    return null;
  }).filter(Boolean).slice(0, 5);
  const first = getIndex().problems[0];
  return html`<section class="panel span-7" aria-labelledby="cont-title">
    <div class="panel-head"><h2 class="label grow" id="cont-title">Continue</h2></div>
    ${items.length ? html`<ul class="list">${items.map((it) => html`<li>
        <a class="strong" href=${'#' + it.to}>${it.title}</a><span class="muted small">${it.meta}</span><span class="push muted small">${timeAgo(it.at)}</span></li>`)}</ul>`
      : html`<div class="empty small">Nothing opened yet.${first && html` Try <a href=${href(`/p/${first.id}`)}>${first.title}</a>, or press <span class="kbd">/</span> to search.`}</div>`}
  </section>`;
}

function Progress() {
  const idx = getIndex();
  const prog = useStore(progress);
  const stats = useStore(mcqStats);
  const solved = idx.problems.filter((p) => statusOf(p, prog) === 'solved').length;
  const tried = idx.problems.filter((p) => statusOf(p, prog) === 'attempted').length;
  const q = Object.values(stats.q);
  const seen = q.filter((x) => x.seen).length;
  const right = q.filter((x) => x.seen && x.last).length;
  const totalQ = idx.mcq.reduce((a, s) => a + s.count, 0);
  return html`<section class="panel span-5" aria-labelledby="prog-title">
    <div class="panel-head"><h2 class="label grow" id="prog-title">Your progress</h2><a class="small" href="#/settings">export</a></div>
    <div class="panel-body stack">
      <div class="stack tight"><div class="row between"><span>Problems solved</span><span class="mono">${solved} / ${idx.problems.length}</span></div>
        <${Bar} value=${idx.problems.length ? solved / idx.problems.length : 0} tone="pass" label="Problems solved" />
        <span class="small muted">${tried} attempted, not yet accepted</span></div>
      <div class="stack tight"><div class="row between"><span>MCQs answered</span><span class="mono">${seen} / ${totalQ}</span></div>
        <${Bar} value=${totalQ ? seen / totalQ : 0} label="MCQs answered" />
        <span class="small muted">${seen ? `${Math.round((100 * right) / seen)}% right on the latest try` : 'no answers yet'}${q.some((x) => x.bookmarked) ? ` · ${q.filter((x) => x.bookmarked).length} bookmarked` : ''}</span></div>
      <p class="small muted" style="margin:0">Progress is stored in this browser only.</p>
    </div>
  </section>`;
}

export function HomePage() {
  useDocumentTitle(null);
  const idx = getIndex();
  const mcqCount = idx.mcq.reduce((a, s) => a + s.count, 0);
  const recent = [...idx.problems].sort((a, b) => (b.added || '').localeCompare(a.added || '') || (b.number ?? 0) - (a.number ?? 0)).slice(0, 5);
  return html`<div class="stack loose">
    <section class="panel hero" aria-labelledby="hero-title">
      <svg class="hero-mark" viewBox="0 0 22 22" aria-hidden="true"><rect x="1" y="1" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1"/><path d="M11 4v14M4 11h14" stroke="currentColor" stroke-width="1"/></svg>
      <div class="panel-body stack">
        <span class="label">Practice for online assessments</span>
        <h1 class="display hero-title" id="hero-title">The OA questions that never made it to LeetCode.</h1>
        <p class="lede">Problems and MCQs from real online assessments, with a judge that runs in this tab: hidden edge cases, maximum-size stress tests, time and memory limits scaled to the original judge, and a scaling check that names your complexity.</p>
        <div class="row" style="margin-top:6px">
          <a class="btn primary" href="#/problems">Browse problems</a>
          <a class="btn" href="#/oa">Start a mock OA</a>
          <a class="btn" href="#/mcq">Practice MCQs</a>
        </div>
      </div>
      <div class="stats">
        <div class="stat"><div class="label">Problems</div><div class="value">${idx.problems.length}</div></div>
        <div class="stat"><div class="label">MCQs</div><div class="value">${mcqCount}</div></div>
        <div class="stat"><div class="label">Companies</div><div class="value">${idx.companies.length}</div></div>
        <div class="stat"><div class="label">Mock OAs</div><div class="value">${idx.collections.length}</div></div>
      </div>
    </section>

    <div class="home-grid">
      <${Continue} />
      <${Progress} />
      <section class="panel span-4" aria-labelledby="co-title">
        <div class="panel-head"><h2 class="label grow" id="co-title">Companies</h2><a class="small" href="#/companies">all</a></div>
        <ul class="list">${idx.companies.map((c) => html`<li><a class="strong" href=${href(`/c/${c.id}`)}>${c.name}</a>
          <span class="push mono muted small">${[c.problems && `${c.problems} coding`, c.mcqQuestions && `${c.mcqQuestions} MCQ`].filter(Boolean).join(' · ')}</span></li>`)}</ul>
      </section>
      <section class="panel span-4" aria-labelledby="oa-title">
        <div class="panel-head"><h2 class="label grow" id="oa-title">Mock OAs</h2><a class="small" href="#/oa">all</a></div>
        <ul class="list">${idx.collections.map((c) => html`<li><a class="strong" href=${href(`/oa/${c.id}`)}>${c.title}</a>
          <span class="muted small">${c.items.length} items${c.durationMin ? ` · ${c.durationMin} min` : ''}</span></li>`)}</ul>
      </section>
      <section class="panel span-4" aria-labelledby="sheet-title">
        <div class="panel-head"><h2 class="label grow" id="sheet-title">Sheets</h2><a class="small" href="#/sheets">all</a></div>
        ${(idx.sheets || []).length ? html`<ul class="list">${idx.sheets.map((sh) => html`<li><a class="strong" href=${href(`/sheets/${sh.id}`)}>${sh.title}</a>
          <span class="muted small">${sh.count} problems · ${sh.built} here</span></li>`)}</ul>`
          : html`<div class="empty small">No sheets yet.</div>`}
      </section>
      <section class="panel span-12" aria-labelledby="how-title">
        <div class="panel-head"><h2 class="label grow" id="how-title">How the judge works</h2></div>
        <div class="panel-body small how-cols">
          <p style="margin:0">C++17 (clang 8) and Python 3.14 compile and run as WebAssembly in your browser; SQL runs on SQLite. Nothing is uploaded.</p>
          <p style="margin:0">Limits come from the original judge, adjusted for the browser and this device. Hidden tests include edge cases, random cases checked against a brute force, and maximum-size inputs.</p>
          <p style="margin:0" class="muted">The first C++ run downloads about 19 MB and Python about 14 MB; both are cached afterwards. C++ here has no exceptions, threads or <code>__gnu_pbds</code>, and recursion stops near 30 000 frames.</p>
        </div>
      </section>
      <section class="panel span-12" aria-labelledby="new-title">
        <div class="panel-head"><h2 class="label grow" id="new-title">Recently added</h2><a class="small" href="#/problems">all problems</a></div>
        <${ProblemTable} problems=${recent} />
      </section>
      <section class="panel span-12">
        <div class="panel-body row between">
          <div class="stack tight" style="max-width:70ch"><strong>Found a problem that is not here?</strong>
            <span class="muted small">Describe it in a chat with the coding agent: it writes the statement, solutions, brute force and tests, checks them, and publishes. The Add content page has the prompt to paste first.</span></div>
          <a class="btn" href="#/add"><${Icon} name="plus" size=${14} /> Add content</a>
        </div>
      </section>
    </div>
  </div>`;
}

