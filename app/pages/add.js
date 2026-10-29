// How to add content: the prompt to paste into a coding-agent chat, and what to describe.
import { html, useEffect, useState } from 'htm/preact';
import { useDocumentTitle, CopyButton, Code } from '../ui.js';

const PROMPT_URL = new URL('../../docs/agent-prompt.md', import.meta.url);

const TEMPLATES = [
  {
    title: 'A coding problem',
    text: `Company: <name>    Test: <OA name or round>    Date: <month year>
Platform: <HackerRank / DoSelect / Codeforces-style / ...>    Section: <optional>

<paste the full statement, input/output format and constraints>

Examples:
<sample input and output, with explanations if given>

Stub: <paste the function signature, or say "full program reading stdin">
Time limit: <if shown>    Anything cut off: <say what is missing>`,
  },
  {
    title: 'MCQs',
    text: `Company: <name>    Test: <name>    Date: <date>
Marking: <e.g. +1 / -0.25>    Time for the section: <minutes>

1. <question>
   A) ...   B) ...   C) ...   D) ...
   Answer: <letter, if known>

2. ...`,
  },
  {
    title: 'A whole OA',
    text: `Company: <name>    Test: <name>    Date: <date>
Platform: <platform>    Duration: <minutes>    Sections: <e.g. 2 coding + 15 MCQ>

Then every question in order, as in the templates above.
Screenshots or a PDF of the questions are fine too.`,
  },
];

const FILES = [
  ['content/problems/<id>/problem.json', 'title, N°, mode, signature or schema, limits, checker, complexity, hints, notes, company tags'],
  ['statement.md · editorial.md', 'the task as shown on the Problem tab; the approach, complexity and pitfalls'],
  ['solution.cpp · solution.py · brute.py', 'reference solutions (they must agree) and a slow, obviously correct brute force'],
  ['tests.json · gen.js', 'examples and edge cases by hand, plus seeded random, stress and scaling tests'],
  ['content/mcq/<set>.json', 'MCQ sets: questions, options, answers, explanations, marking and time'],
  ['content/collections/<id>.json', 'a mock OA: which problems and MCQ sets, in order, with platform notes'],
  ['content/companies.json · content/index.json', 'company names; the index is rebuilt by the build command'],
];

export function AddContentPage() {
  useDocumentTitle('Add content');
  const [prompt, setPrompt] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => {
    fetch(PROMPT_URL, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`)))).then(setPrompt, setErr);
  }, []);
  return html`<div class="stack loose">
    <div class="stack tight">
      <h1 class="display">Add problems, MCQs or a whole OA</h1>
      <p class="lede">The site is static: new content is a set of files in this repository. A coding agent writes them, checks them, and publishes. You only describe the problem.</p>
    </div>
    <div class="cols-2">
      <section class="panel" aria-labelledby="how-add">
        <div class="panel-head"><h2 class="label grow" id="how-add">How it works</h2></div>
        <div class="panel-body">
          <ol class="steps">
            <li>Open a Claude Code session on your repository: on claude.ai/code, or the <code>claude</code> command in a clone.</li>
            <li>Paste the prompt on this page, then describe what to add underneath it. Paste the statement, attach screenshots, or describe it loosely; several items at once is fine.</li>
            <li>The agent picks the format (function stub, full program, class design, SQL, MCQ), writes the statement, solutions, brute force and tests, and runs the checker until the C++, Python and brute-force answers agree.</li>
            <li>It commits and pushes. GitHub Pages republishes within a couple of minutes, and the agent replies with the links and any assumptions it made.</li>
          </ol>
        </div>
      </section>
      <section class="panel" aria-labelledby="what-made">
        <div class="panel-head"><h2 class="label grow" id="what-made">What gets written</h2></div>
        <div class="table-wrap"><table class="table"><tbody>
          ${FILES.map(([f, d]) => html`<tr><td class="num" style="white-space:normal;min-width:180px">${f}</td><td class="small">${d}</td></tr>`)}
        </tbody></table></div>
      </section>
    </div>
    <section class="panel prompt-box" aria-labelledby="the-prompt">
      <div class="panel-head"><h2 class="label grow" id="the-prompt">The prompt · paste this first</h2>${prompt && html`<${CopyButton} text=${prompt} label="Copy the prompt" small=${false}>Copy prompt<//>`}</div>
      <div class="panel-body">
        ${err ? html`<p class="tone-fail">Could not load docs/agent-prompt.md (${String(err.message || err)}).</p>`
          : prompt == null ? html`<p class="muted">Loading…</p>` : html`<pre class="code wrap">${prompt}</pre>`}
        <p class="small muted" style="margin:10px 0 0">The same text lives in <code>docs/agent-prompt.md</code>; edit it there and this page follows.</p>
      </div>
    </section>
    <section class="stack" aria-labelledby="templates">
      <h2 class="display" id="templates">What to include in your description</h2>
      <p class="muted" style="margin:-6px 0 0">Optional, but it saves the agent guessing. Missing details are fine: it fills gaps with reasonable assumptions and tells you what it assumed.</p>
      <div class="cards">${TEMPLATES.map((t) => html`<article class="panel">
        <div class="panel-head"><span class="label grow">${t.title}</span><${CopyButton} text=${t.text} label=${`Copy the ${t.title} template`} /></div>
        <div class="panel-body"><pre class="code wrap" style="font-size:12px">${t.text}</pre></div>
      </article>`)}</div>
    </section>
    <section class="panel" aria-labelledby="run-checks">
      <div class="panel-head"><h2 class="label grow" id="run-checks">Running the checks yourself</h2></div>
      <div class="panel-body stack tight">
        <p class="small" style="margin:0">Needs Node 20+, g++ and python3. From the repository root:</p>
        <${Code} code=${'node tools/arena.mjs check          # verify every problem, MCQ set and mock OA\nnode tools/arena.mjs build <id>     # recompute expected outputs for one problem\nnode tools/arena.mjs serve          # preview the site on http://127.0.0.1:8080/'} lang="" copy />
      </div>
    </section>
  </div>`;
}
