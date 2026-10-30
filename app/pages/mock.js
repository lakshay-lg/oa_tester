// Mock OAs: a collection (problems + MCQ sets from one real assessment) taken against one timer,
// with hints and editorials hidden. Problems score by the best submission's passed tests.
import { html, useEffect, useState } from 'htm/preact';
import { getIndex, companyName, problemMeta, mcqMeta, loadCollection } from '../lib/content.js';
import { href } from '../lib/router.js';
import { load, progress, useStore } from '../lib/store.js';
import { Markdown, useDocumentTitle, timeAgo, MODE_LABEL, fmtDate } from '../ui.js';
import { statusOf } from './problems.js';

export const mockKey = (id) => `mock:${id}`;

export function itemTitle(it) {
  if (it.type === 'problem') return problemMeta(it.id)?.title || it.id;
  return mcqMeta(it.id)?.title || it.id;
}

export function MockListPage() {
  useDocumentTitle('Mock OAs');
  const idx = getIndex();
  return html`<div class="stack loose">
    <div class="stack tight">
      <h1 class="display">Mock OAs</h1>
      <p class="lede">Each mock is one real assessment: its problems and MCQs against the original clock. Hints and editorials stay hidden until you finish.</p>
    </div>
    <div class="cards">${idx.collections.map((c) => {
      const coding = c.items.filter((i) => i.type === 'problem').length;
      const mcq = c.items.filter((i) => i.type === 'mcq').reduce((a, i) => a + (mcqMeta(i.id)?.count || 0), 0);
      const live = load(mockKey(c.id));
      return html`<article class="panel" style="display:flex;flex-direction:column">
        <div class="panel-head"><span class="label grow">${companyName(c.company)}</span>${c.date && html`<span class="label">${fmtDate(c.date)}</span>`}</div>
        <div class="panel-body stack tight" style="flex:1">
          <h2 class="display"><a href=${href(`/oa/${c.id}`)} style="color:inherit;text-decoration:none">${c.title}</a></h2>
          <p class="small" style="margin:0">${[coding && `${coding} coding`, mcq && `${mcq} MCQs`, c.durationMin && `${c.durationMin} min`].filter(Boolean).join(' · ')}</p>
          ${c.platform && html`<p class="small muted" style="margin:0">${c.platform}</p>`}
        </div>
        <div class="panel-foot"><a class="btn quiet" href=${href(`/oa/${c.id}`)}>Details</a>
          <a class="btn primary push" href=${href(`/oa/${c.id}/run`)}>${live && !live.finishedAt ? 'Resume' : 'Start'}</a></div>
      </article>`;
    })}</div>
  </div>`;
}

export function CollectionPage({ id }) {
  const [col, setCol] = useState(null);
  const [err, setErr] = useState(null);
  const prog = useStore(progress);
  useEffect(() => { loadCollection(id).then(setCol, setErr); }, [id]);
  useDocumentTitle(col?.title || 'Mock OA');
  if (err) return html`<div class="panel"><div class="empty"><h1 class="display">Mock OA not found</h1><a href="#/oa">All mock OAs</a></div></div>`;
  if (!col) return html`<p class="muted">Loading…</p>`;
  const attempts = (load('mock-attempts', []) || []).filter((a) => a.id === id).slice(0, 6);
  const live = load(mockKey(id));
  return html`<div class="stack loose">
    <div class="stack tight">
      <a href="#/oa" class="small">← All mock OAs</a>
      <h1 class="display">${col.title}</h1>
      ${col.summary && html`<p class="lede">${col.summary}</p>`}
      <div class="tags">${col.company && html`<a class="tag" href=${href(`/c/${col.company}`)}>${companyName(col.company)}</a>`}${col.date && html`<span class="tag">${fmtDate(col.date)}</span>`}
        ${col.durationMin && html`<span class="tag">${col.durationMin} min</span>`}${col.platform && html`<span class="tag">${col.platform.split(':')[0]}</span>`}</div>
    </div>
    <div class="cols-2">
      <section class="panel" aria-labelledby="col-items">
        <div class="panel-head"><h2 class="label grow" id="col-items">In this OA</h2></div>
        <ol class="list">${col.items.map((it, i) => {
          const m = it.type === 'problem' ? problemMeta(it.id) : mcqMeta(it.id);
          return html`<li><span class="mono muted">${String(i + 1).padStart(2, '0')}</span>
            <a class="strong" href=${it.type === 'problem' ? href(`/p/${it.id}`, { list: `oa:${id}` }) : href(`/mcq/${it.id}`)}>${itemTitle(it)}</a>
            <span class="muted small">${it.section || ''}${it.type === 'problem' && m ? ` · ${MODE_LABEL[m.mode]}` : it.type === 'mcq' && m ? ` · ${m.count} MCQs` : ''}</span>
            ${it.type === 'problem' && statusOf({ id: it.id }, prog) === 'solved' && html`<span class="push tone-pass small">solved</span>`}</li>`;
        })}</ol>
        <div class="panel-foot">
          <a class="btn primary" href=${href(`/oa/${id}/run`)}>${live && !live.finishedAt ? 'Resume the mock' : `Start the mock${col.durationMin ? ` · ${col.durationMin} min` : ''}`}</a>
          <span class="small muted">Opening a problem above practises it untimed, with hints.</span>
        </div>
      </section>
      <section class="panel" aria-labelledby="col-notes">
        <div class="panel-head"><h2 class="label grow" id="col-notes">Notes</h2></div>
        <div class="panel-body">${col.platform && html`<p style="margin:0 0 10px"><strong>Platform.</strong> ${col.platform}</p>`}${col.notes ? html`<${Markdown} src=${col.notes} />` : html`<p class="muted" style="margin:0">No notes.</p>`}</div>
        ${attempts.length > 0 && html`<div class="panel-head" style="border-top:1px solid var(--rule)"><span class="label">Your attempts</span></div>
          <ul class="list">${attempts.map((a) => html`<li><span>${a.summary}</span><span class="push muted small">${timeAgo(a.at)}</span></li>`)}</ul>`}
      </section>
    </div>
  </div>`;
}
