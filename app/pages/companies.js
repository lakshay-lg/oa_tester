// Company-wise view: every company with tagged problems, MCQ sets or mock OAs.
import { html } from 'htm/preact';
import { getIndex, companyMeta } from '../lib/content.js';
import { href } from '../lib/router.js';
import { progress, useStore } from '../lib/store.js';
import { Bar, useDocumentTitle } from '../ui.js';
import { ProblemTable, statusOf } from './problems.js';

export function CompaniesPage() {
  useDocumentTitle('Companies');
  const idx = getIndex();
  const prog = useStore(progress);
  const untagged = idx.problems.filter((p) => !p.companies.length).length;
  return html`<div class="stack loose">
    <div class="stack tight">
      <h1 class="display">Companies</h1>
      <p class="lede">Problems, MCQ sets and full mock OAs grouped by the company that asked them. A company appears once something is tagged with it.</p>
    </div>
    ${idx.companies.length ? html`<div class="cards">${idx.companies.map((c) => {
      const probs = idx.problems.filter((p) => p.companies.includes(c.id));
      const solved = probs.filter((p) => statusOf(p, prog) === 'solved').length;
      return html`<article class="panel" style="display:flex;flex-direction:column">
        <div class="panel-head"><span class="label grow">${c.collections} mock OA${c.collections === 1 ? '' : 's'}</span></div>
        <div class="panel-body stack tight" style="flex:1">
          <h2 class="display"><a href=${href(`/c/${c.id}`)} style="color:inherit;text-decoration:none">${c.name}</a></h2>
          ${c.about && html`<p class="small" style="margin:0">${c.about}</p>`}
          <p class="muted small" style="margin:0">${[c.problems && `${c.problems} coding problem${c.problems === 1 ? '' : 's'}`, c.mcqQuestions && `${c.mcqQuestions} MCQs in ${c.mcqSets} set${c.mcqSets === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}</p>
          ${probs.length > 0 && html`<${Bar} value=${solved / probs.length} tone="pass" label=${`${solved} of ${probs.length} solved`} /><span class="small muted">${solved} of ${probs.length} solved</span>`}
        </div>
        <div class="panel-foot"><a class="btn" href=${href(`/c/${c.id}`)}>Open</a>
          ${c.problems > 0 && html`<a class="btn quiet" href=${href('/problems', { company: c.id })}>Problems</a>`}</div>
      </article>`;
    })}</div>` : html`<div class="panel"><div class="empty">No company tags yet.</div></div>`}
    ${untagged > 0 && html`<p class="small muted">${untagged} problem${untagged === 1 ? ' has' : 's have'} no company tag: <a href=${href('/problems', { company: 'none' })}>see ${untagged === 1 ? 'it' : 'them'}</a>.</p>`}
  </div>`;
}

export function CompanyPage({ id }) {
  const idx = getIndex();
  const c = companyMeta(id);
  useDocumentTitle(c ? c.name : 'Company');
  if (!c) return html`<div class="panel"><div class="empty"><h1 class="display">Unknown company</h1><a href="#/companies">All companies</a></div></div>`;
  const probs = idx.problems.filter((p) => p.companies.includes(id));
  const sets = idx.mcq.filter((s) => s.companies.includes(id));
  const cols = idx.collections.filter((x) => x.company === id);
  return html`<div class="stack loose">
    <div class="stack tight">
      <a href="#/companies" class="small">← All companies</a>
      <h1 class="display">${c.name}</h1>
      ${c.about && html`<p class="lede">${c.about}</p>`}
      <p class="mono muted" style="margin:0">${[probs.length && `${probs.length} coding`, sets.length && `${c.mcqQuestions} MCQs`, cols.length && `${cols.length} mock OA${cols.length === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}</p>
    </div>
    ${cols.length > 0 && html`<section class="panel" aria-labelledby="c-oa"><div class="panel-head"><h2 class="label grow" id="c-oa">Mock OAs</h2></div>
      <ul class="list">${cols.map((x) => html`<li><a class="strong" href=${href(`/oa/${x.id}`)}>${x.title}</a>
        <span class="muted small">${x.items.length} items${x.durationMin ? ` · ${x.durationMin} min` : ''}${x.platform ? ` · ${x.platform}` : ''}</span>
        <a class="btn small push" href=${href(`/oa/${x.id}/run`)}>Start</a></li>`)}</ul></section>`}
    ${probs.length > 0 && html`<section class="panel" aria-labelledby="c-p"><div class="panel-head"><h2 class="label grow" id="c-p">Coding problems</h2></div>
      <${ProblemTable} problems=${probs} showCompany=${false} linkQuery=${{ list: `company:${id}` }} /></section>`}
    ${sets.length > 0 && html`<section class="panel" aria-labelledby="c-m"><div class="panel-head"><h2 class="label grow" id="c-m">MCQ sets</h2></div>
      <ul class="list">${sets.map((s) => html`<li><a class="strong" href=${href(`/mcq/${s.id}`)}>${s.title}</a><span class="muted small">${s.count} questions${s.timeLimitMin ? ` · ${s.timeLimitMin} min` : ''}</span>
        <span class="push row"><a class="btn small" href=${href(`/mcq/${s.id}/practice`)}>Practice</a><a class="btn small primary" href=${href(`/mcq/${s.id}/test`)}>Test</a></span></li>`)}</ul></section>`}
  </div>`;
}
