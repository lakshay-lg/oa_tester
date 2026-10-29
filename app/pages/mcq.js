// MCQ pages: set list + custom quiz builder, set overview, study list, and session pages.
import { html, useEffect, useMemo, useState } from 'htm/preact';
import { getIndex, loadMcqSet, loadAllMcq, companyName } from '../lib/content.js';
import { navigate, href } from '../lib/router.js';
import { load, mcqStats, useStore, toggleBookmark, touchRecent } from '../lib/store.js';
import { Markdown, Icon, useDocumentTitle, topicLabel, timeAgo, Seg, confirmDialog } from '../ui.js';
import { QuizRunner, newSession, loadSession, saveSession, dropSession, qkey } from '../quiz/runner.js';

const LETTERS = 'ABCDEFGHIJ';

function setStats(set, stats) {
  let seen = 0, right = 0;
  for (const q of set.questions || []) {
    const st = stats.q[qkey(set.id, q)];
    if (st?.seen) { seen++; if (st.last) right++; }
  }
  return { seen, right };
}

function useAllSets() {
  const [sets, setSets] = useState(null);
  useEffect(() => { loadAllMcq().then(setSets).catch(() => setSets([])); }, []);
  return sets;
}

function SetCard({ meta, set, stats }) {
  const st = set ? setStats(set, stats) : null;
  const session = loadSession(`set:${meta.id}:test`);
  const live = session && !session.finishedAt;
  return html`<article class="panel" style="display:flex;flex-direction:column">
    <div class="panel-head"><span class="label grow">${meta.companies.map((c) => companyName(c)).join(' · ') || 'General'}</span><span class="label">${meta.count} questions</span></div>
    <div class="panel-body stack tight" style="flex:1">
      <h2 class="display"><a href=${href(`/mcq/${meta.id}`)} style="color:inherit;text-decoration:none">${meta.title}</a></h2>
      ${meta.description && html`<p class="muted small" style="margin:0">${meta.description}</p>`}
      <div class="tags">${meta.topics.slice(0, 6).map((t) => html`<span class="tag">${topicLabel(t)}</span>`)}${meta.topics.length > 6 && html`<span class="tag">+${meta.topics.length - 6}</span>`}</div>
      <p class="small muted" style="margin:0">${meta.timeLimitMin ? `${meta.timeLimitMin} min test` : 'untimed'} · marking +${meta.marking?.correct ?? 1} / −${Math.abs(meta.marking?.wrong ?? 0)}${st ? ` · ${st.seen}/${meta.count} seen, ${st.right} right last time` : ''}</p>
    </div>
    <div class="panel-foot">
      <a class="btn" href=${href(`/mcq/${meta.id}/practice`)}>Practice</a>
      <a class="btn primary" href=${href(`/mcq/${meta.id}/test`)}>${live ? 'Resume test' : 'Timed test'}</a>
    </div>
  </article>`;
}

function QuizBuilder({ sets, stats }) {
  const [topics, setTopics] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pool, setPool] = useState('all');
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState('practice');
  const all = useMemo(() => (sets || []).flatMap((s) => s.questions.map((q) => ({ setId: s.id, q, companies: s.companies || [] }))), [sets]);
  const topicCounts = useMemo(() => { const c = {}; for (const it of all) c[it.q.topic || 'general'] = (c[it.q.topic || 'general'] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); }, [all]);
  const filtered = all.filter((it) => {
    const st = stats.q[qkey(it.setId, it.q)];
    if (topics.length && !topics.includes(it.q.topic || 'general')) return false;
    if (companies.length && !it.companies.some((c) => companies.includes(c))) return false;
    if (pool === 'new' && st?.seen) return false;
    if (pool === 'wrong' && !(st?.seen && !st.last)) return false;
    if (pool === 'bookmarked' && !st?.bookmarked) return false;
    return true;
  });
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const start = async () => {
    const existing = loadSession('custom');
    if (existing && !existing.finishedAt && !(await confirmDialog({ title: 'Replace the unfinished custom quiz?', body: 'Your custom quiz in progress will be discarded.', ok: 'Start new' }))) return;
    const n = count === 'all' ? filtered.length : Math.min(count, filtered.length);
    const items = [...filtered].sort(() => Math.random() - 0.5).slice(0, n);
    const s = newSession({ id: 'custom', title: 'Custom quiz', mode, items, marking: { correct: 1, wrong: mode === 'test' ? 0.25 : 0 }, timeLimitMin: mode === 'test' ? Math.max(2, Math.round(n * 1.2)) : null });
    saveSession(s);
    navigate('/quiz');
  };
  if (!sets) return html`<section class="panel"><div class="panel-body muted">Loading questions…</div></section>`;
  const cos = getIndex().companies.filter((c) => c.mcqQuestions);
  return html`<section class="panel" aria-labelledby="qb-title">
    <div class="panel-head"><h2 class="display grow" id="qb-title" style="font-size:18px">Build a quiz</h2><span class="label">${filtered.length} match</span></div>
    <div class="panel-body stack">
      <div class="stack tight"><span class="label">Topics</span>
        <div class="chips-filter">${topicCounts.map(([t, n]) => html`<button type="button" class="chip" aria-pressed=${topics.includes(t) ? 'true' : 'false'} onClick=${() => toggle(topics, setTopics, t)}>${topicLabel(t)} <span class="n">${n}</span></button>`)}</div></div>
      ${cos.length > 1 && html`<div class="stack tight"><span class="label">Companies</span>
        <div class="chips-filter">${cos.map((c) => html`<button type="button" class="chip" aria-pressed=${companies.includes(c.id) ? 'true' : 'false'} onClick=${() => toggle(companies, setCompanies, c.id)}>${c.name} <span class="n">${c.mcqQuestions}</span></button>`)}</div></div>`}
      <div class="row" style="gap:16px">
        <div class="stack tight"><span class="label">Questions</span>
          <${Seg} name="qb-pool" label="Question pool" value=${pool} onChange=${setPool} options=${[{ value: 'all', label: 'All' }, { value: 'new', label: 'Unseen' }, { value: 'wrong', label: 'Got wrong' }, { value: 'bookmarked', label: 'Bookmarked' }]} /></div>
        <div class="stack tight"><span class="label">How many</span>
          <${Seg} name="qb-count" label="Number of questions" value=${count} onChange=${setCount} options=${[5, 10, 20, 'all'].map((v) => ({ value: v, label: String(v) }))} /></div>
        <div class="stack tight"><span class="label">Mode</span>
          <${Seg} name="qb-mode" label="Mode" value=${mode} onChange=${setMode} options=${[{ value: 'practice', label: 'Practice' }, { value: 'test', label: 'Timed (−0.25)' }]} /></div>
      </div>
      <div class="row"><button type="button" class="btn primary" disabled=${!filtered.length} onClick=${start}>Start ${count === 'all' ? filtered.length : Math.min(count, filtered.length)} questions</button>
        ${loadSession('custom') && !loadSession('custom').finishedAt && html`<a class="btn quiet" href="#/quiz">Resume the unfinished quiz</a>`}</div>
    </div>
  </section>`;
}

export function McqHome() {
  useDocumentTitle('MCQ practice');
  const idx = getIndex();
  const sets = useAllSets();
  const stats = useStore(mcqStats);
  const byId = Object.fromEntries((sets || []).map((s) => [s.id, s]));
  const bookmarked = Object.values(stats.q).filter((x) => x.bookmarked).length;
  const attempts = (load('mcq-attempts', []) || []).slice(0, 6);
  return html`<div class="stack loose">
    <div class="stack tight">
      <h1 class="display">MCQ practice</h1>
      <p class="lede">Aptitude, CS fundamentals and data questions from real OAs. Practice shows the answer as soon as you pick; a timed test hides answers until you submit and applies the paper's marking.</p>
    </div>
    <div class="cards">${idx.mcq.map((m) => html`<${SetCard} meta=${m} set=${byId[m.id]} stats=${stats} />`)}</div>
    <div class="cols-2">
      <${QuizBuilder} sets=${sets} stats=${stats} />
      <section class="panel" aria-label="Recent attempts">
        <div class="panel-head"><span class="label grow">Recent attempts</span>${bookmarked > 0 && html`<span class="label">${bookmarked} bookmarked</span>`}</div>
        ${attempts.length ? html`<ul class="list">${attempts.map((a) => html`<li><strong>${a.title}</strong><span class="muted small">${a.mode}</span>
          <span class="push mono">${+a.score.toFixed(2)} / ${a.max}</span><span class="muted small">${timeAgo(a.at)}</span></li>`)}</ul>`
          : html`<div class="empty small">No attempts yet. Results of finished practice runs and tests appear here.</div>`}
      </section>
    </div>
  </div>`;
}

function StudyList({ set }) {
  const stats = useStore(mcqStats);
  return html`<ol class="list">${set.questions.map((q, i) => {
    const k = qkey(set.id, q);
    const type = q.type || 'single';
    return html`<li style="display:block">
      <div class="row" style="margin-bottom:6px"><span class="tag">Q${i + 1}</span><span class="tag">${topicLabel(q.topic || 'general')}</span>${q.difficulty && html`<span class=${'tag diff-' + q.difficulty}>${q.difficulty}</span>`}
        <button type="button" class="icon-btn quiet small push" aria-pressed=${stats.q[k]?.bookmarked ? 'true' : 'false'} aria-label="Bookmark" onClick=${() => toggleBookmark(k)}><${Icon} name=${stats.q[k]?.bookmarked ? 'bookmarkOn' : 'bookmark'} size=${14} /></button></div>
      <${Markdown} src=${q.prompt} class="wide" />
      ${(type === 'single' || type === 'multiple') && html`<ul style="list-style:none;padding:0;margin:8px 0 0">${q.options.map((o, j) => {
        const right = type === 'single' ? j === q.answer : q.answer.includes(j);
        return html`<li class=${right ? 'tone-pass' : ''} style="padding:2px 0"><span class="mono">${LETTERS[j]}.</span> <${Markdown} inline src=${o} />${right ? ' ✓' : ''}</li>`;
      })}</ul>`}
      ${(type === 'numeric' || type === 'text') && html`<p class="tone-pass" style="margin:6px 0 0">Answer: ${Array.isArray(q.answer) ? q.answer.join(' or ') : String(q.answer)}</p>`}
      ${q.explanation && html`<div class="small muted" style="margin-top:6px"><${Markdown} src=${q.explanation} class="wide" /></div>`}
    </li>`;
  })}</ol>`;
}

export function McqSetPage({ id }) {
  const [set, setSet] = useState(null);
  const [err, setErr] = useState(null);
  const [study, setStudy] = useState(false);
  useEffect(() => { loadMcqSet(id).then(setSet, setErr); }, [id]);
  useDocumentTitle(set?.title || 'MCQ set');
  if (err) return html`<div class="panel"><div class="empty"><h1 class="display">MCQ set not found</h1><a href="#/mcq">All MCQ sets</a></div></div>`;
  if (!set) return html`<p class="muted">Loading…</p>`;
  const topics = {};
  for (const q of set.questions) topics[q.topic || 'general'] = (topics[q.topic || 'general'] || 0) + 1;
  const attempts = (load('mcq-attempts', []) || []).filter((a) => a.id.startsWith(`set:${id}:`)).slice(0, 8);
  const test = loadSession(`set:${id}:test`);
  const practice = loadSession(`set:${id}:practice`);
  return html`<div class="stack loose">
    <div class="stack tight">
      <a href="#/mcq" class="small">← All MCQ sets</a>
      <h1 class="display">${set.title}</h1>
      ${set.description && html`<p class="lede">${set.description}</p>`}
      <div class="tags">${(set.companies || []).map((c) => html`<a class="tag" href=${href(`/c/${c}`)}>${companyName(c)}</a>`)}<span class="tag">${set.questions.length} questions</span>
        ${set.timeLimitMin && html`<span class="tag">${set.timeLimitMin} min</span>`}<span class="tag">+${set.marking?.correct ?? 1} / −${Math.abs(set.marking?.wrong ?? 0)}</span></div>
    </div>
    <div class="cols-2">
      <section class="panel"><div class="panel-head"><span class="label">Start</span></div>
        <div class="panel-body stack">
          <div class="row">
            <a class="btn" href=${href(`/mcq/${id}/practice`)}>${practice && !practice.finishedAt ? 'Resume practice' : 'Practice'}</a>
            <a class="btn primary" href=${href(`/mcq/${id}/test`)}>${test && !test.finishedAt ? 'Resume timed test' : `Timed test${set.timeLimitMin ? ` · ${set.timeLimitMin} min` : ''}`}</a>
            <button type="button" class="btn quiet" onClick=${() => setStudy(!study)} aria-expanded=${study ? 'true' : 'false'}>${study ? 'Hide' : 'Show'} all answers</button>
          </div>
          <p class="small muted" style="margin:0">Options are shuffled every attempt. Practice records each answer as you go; a test records them when you submit.</p>
          ${set.source && html`<p class="small muted" style="margin:0">Source: ${set.source}</p>`}
          ${set.notes && html`<div class="callout"><${Markdown} src=${set.notes} class="wide" /></div>`}
        </div></section>
      <section class="panel"><div class="panel-head"><span class="label">Topics</span></div>
        <ul class="list">${Object.entries(topics).sort((a, b) => b[1] - a[1]).map(([t, n]) => html`<li><span>${topicLabel(t)}</span><span class="push mono muted">${n}</span></li>`)}</ul>
        ${attempts.length > 0 && html`<div class="panel-head" style="border-top:1px solid var(--rule)"><span class="label">Your attempts</span></div>
          <ul class="list">${attempts.map((a) => html`<li><span>${a.mode}</span><span class="push mono">${+a.score.toFixed(2)} / ${a.max}</span><span class="muted small">${timeAgo(a.at)}</span></li>`)}</ul>`}
      </section>
    </div>
    ${study && html`<section class="panel" aria-label="All questions with answers"><div class="panel-head"><span class="label">All questions with answers</span></div><${StudyList} set=${set} /></section>`}
  </div>`;
}

function SessionPage({ sid, build, qmap, exitTo, exitLabel, title }) {
  const [session, setSession] = useState(() => loadSession(sid));
  useDocumentTitle(title);
  useEffect(() => {
    if (!qmap) return;
    // Content changed since the session started (a question was removed): start over.
    if (session && session.keys.some((k) => !qmap[k])) { dropSession(sid); setSession(null); return; }
    if (!session) { const s = build(); if (s) { saveSession(s); setSession(s); } }
  }, [qmap, session]);
  if (!qmap || !session) return html`<p class="muted">Loading…</p>`;
  const onChange = (s) => { saveSession(s); setSession(s); };
  const retake = () => {
    const next = build(session);
    dropSession(sid);
    if (next) { saveSession(next); setSession(next); } else setSession(null);
  };
  return html`<${QuizRunner} session=${session} qmap=${qmap} onChange=${onChange} onRetake=${retake} onExit=${() => navigate(exitTo)} exitLabel=${exitLabel} />`;
}

export function McqRunPage({ id, mode }) {
  const [set, setSet] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => { loadMcqSet(id).then(setSet, setErr); touchRecent({ type: 'mcq', id, at: Date.now() }); }, [id]);
  const qmap = useMemo(() => (set ? Object.fromEntries(set.questions.map((q) => [qkey(id, q), { setId: id, q }])) : null), [set]);
  if (err) return html`<div class="panel"><div class="empty"><h1 class="display">MCQ set not found</h1><a href="#/mcq">All MCQ sets</a></div></div>`;
  if (!['practice', 'test'].includes(mode)) return html`<div class="panel"><div class="empty"><p>Unknown mode “${mode}”.</p><a class="btn" href=${href(`/mcq/${id}`)}>Back to the set</a></div></div>`;
  const sid = `set:${id}:${mode}`;
  return html`<${SessionPage} key=${sid} sid=${sid} qmap=${qmap} exitTo=${`/mcq/${id}`} exitLabel="Back to the set" title=${set ? `${set.title} · ${mode}` : 'MCQ'}
    build=${() => newSession({ id: sid, title: set.title, mode, items: set.questions.map((q) => ({ setId: id, q })), marking: set.marking, timeLimitMin: set.timeLimitMin })} />`;
}

export function QuizRunPage() {
  const sets = useAllSets();
  const qmap = useMemo(() => (sets ? Object.fromEntries(sets.flatMap((s) => s.questions.map((q) => [qkey(s.id, q), { setId: s.id, q }]))) : null), [sets]);
  if (sets && !loadSession('custom')) {
    return html`<div class="panel"><div class="empty"><h1 class="display">No custom quiz yet</h1><p>Pick topics and a size on the MCQ page.</p><a class="btn" href="#/mcq">Build a quiz</a></div></div>`;
  }
  // Retake keeps the same questions with freshly shuffled options.
  const rebuild = (prev) => (prev ? newSession({
    id: 'custom', title: prev.title, mode: prev.mode, items: prev.keys.map((k) => qmap[k]).filter(Boolean), marking: prev.marking,
    timeLimitMin: prev.deadline ? Math.round((prev.deadline - prev.startedAt) / 60000) : null,
  }) : null);
  return html`<${SessionPage} sid="custom" qmap=${qmap} exitTo="/mcq" exitLabel="Back to MCQ" title="Custom quiz" build=${rebuild} />`;
}

