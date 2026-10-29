// MCQ sessions: practice (instant feedback), timed test (marking, palette, review flags) and review.
// A session is plain JSON in localStorage, so a reload resumes exactly where it was.
import { html, useEffect, useMemo, useRef, useState } from 'htm/preact';
import { createRng } from '../../judge/rng.js';
import { load, save, remove, recordAnswer, toggleBookmark, mcqStats, useStore, settings } from '../lib/store.js';
import { Markdown, Icon, Bar, fmtClock, useTick, confirmDialog, topicLabel, toast } from '../ui.js';

export const qkey = (setId, q) => `${setId}/${q.id}`;
const LETTERS = 'ABCDEFGHIJ';

/** Option display order: shuffled per session (stored answers are often all "A"), unless fixedOrder. */
function optionOrder(q, seed) {
  const n = q.options?.length || 0;
  const idx = [...Array(n).keys()];
  if (q.fixedOrder || n < 2) return idx;
  return createRng(`${seed}:${q.id}`).shuffle(idx);
}

export function newSession({ id, title, mode, items, marking, timeLimitMin, shuffleQuestions = false, deadline = null, meta = {} }) {
  const seed = `${id}:${Date.now()}`;
  let keys = items.map(({ setId, q }) => qkey(setId, q));
  if (shuffleQuestions) keys = createRng(seed).shuffle(keys);
  const order = Object.fromEntries(items.map(({ setId, q }) => [qkey(setId, q), optionOrder(q, seed)]));
  const now = Date.now();
  return {
    id, title, mode, keys, order, answers: {}, checked: {}, flagged: {}, current: 0,
    startedAt: now, deadline: deadline ?? (mode === 'test' && timeLimitMin ? now + timeLimitMin * 60000 : null),
    finishedAt: null, marking: marking || { correct: 1, wrong: 0 }, meta,
  };
}

export const sessionStoreKey = (id) => `quiz:${id}`;
export const loadSession = (id) => load(sessionStoreKey(id), null);
export const saveSession = (s) => save(sessionStoreKey(s.id), s);
export const dropSession = (id) => remove(sessionStoreKey(id));

export function isAnswered(q, v) {
  if (v == null) return false;
  if ((q.type || 'single') === 'multiple') return Array.isArray(v) && v.length > 0;
  if (q.type === 'numeric' || q.type === 'text') return String(v).trim() !== '';
  return true;
}

export function isCorrect(q, v) {
  const type = q.type || 'single';
  if (!isAnswered(q, v)) return false;
  if (type === 'single') return v === q.answer;
  if (type === 'multiple') { const a = [...q.answer].sort(), b = [...v].sort(); return a.length === b.length && a.every((x, i) => x === b[i]); }
  if (type === 'numeric') {
    const x = Number(String(v).replace(/,/g, '').trim());
    if (!Number.isFinite(x)) return false;
    const tol = q.tolerance ?? Math.max(1e-9, Math.abs(q.answer) * 1e-9);
    return Math.abs(x - q.answer) <= tol;
  }
  const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  return (Array.isArray(q.answer) ? q.answer : [q.answer]).some((a) => norm(a) === norm(v));
}

export function score(session, qmap) {
  const m = session.marking || { correct: 1, wrong: 0 };
  let correct = 0, wrong = 0, skipped = 0;
  const byTopic = {};
  for (const k of session.keys) {
    const q = qmap[k]?.q;
    if (!q) continue;
    const t = q.topic || 'general';
    byTopic[t] ||= { correct: 0, total: 0 };
    byTopic[t].total++;
    const v = session.answers[k];
    if (!isAnswered(q, v)) skipped++;
    else if (isCorrect(q, v)) { correct++; byTopic[t].correct++; } else wrong++;
  }
  const total = session.keys.length;
  return { correct, wrong, skipped, total, score: correct * m.correct - wrong * Math.abs(m.wrong || 0), max: total * m.correct, byTopic };
}

export function recordAttempt(session, qmap) {
  const sc = score(session, qmap);
  const list = load('mcq-attempts', []) || [];
  list.unshift({ id: session.id, title: session.title, mode: session.mode, ...sc, byTopic: undefined, durationMs: (session.finishedAt || Date.now()) - session.startedAt, at: Date.now() });
  save('mcq-attempts', list.slice(0, 60));
  for (const k of session.keys) {
    const q = qmap[k]?.q;
    if (q && isAnswered(q, session.answers[k]) && !session.checked?.[k]) recordAnswer(k, isCorrect(q, session.answers[k]));
  }
  return sc;
}

const answerText = (q, v, order) => {
  if (!isAnswered(q, v)) return 'not answered';
  const type = q.type || 'single';
  const letter = (i) => LETTERS[order.indexOf(i)] || '?';
  if (type === 'single') return `${letter(v)}. ${q.options[v]}`;
  if (type === 'multiple') return v.map((i) => `${letter(i)}. ${q.options[i]}`).join('; ');
  return String(v);
};
const correctText = (q, order) => {
  const type = q.type || 'single';
  if (type === 'single') return `${LETTERS[order.indexOf(q.answer)]}. ${q.options[q.answer]}`;
  if (type === 'multiple') return q.answer.map((i) => `${LETTERS[order.indexOf(i)]}. ${q.options[i]}`).join('; ');
  return Array.isArray(q.answer) ? q.answer.join(' or ') : String(q.answer);
};

function SourceNotes({ q }) {
  const notes = [];
  if (q.promptReconstructed) notes.push('question text reconstructed from a partial source');
  if (q.optionsReconstructed) notes.push('only the right answer was in the source; the other options are plausible distractors');
  if (q.uncertain) notes.push('the source was unsure about this key');
  if (!notes.length) return null;
  return html`<p class=${'small ' + (q.uncertain ? 'tone-warn' : 'muted')} style="margin:0">Note: ${notes.join('; ')}.</p>`;
}

// ---------- one question ----------
function Question({ q, k, n, total, session, mode, onAnswer, onCheck, locked }) {
  const type = q.type || 'single';
  const order = session.order[k] || [...(q.options || []).keys()];
  const v = session.answers[k];
  const checked = mode === 'review' || (mode === 'practice' && session.checked[k]);
  const optState = (i) => {
    if (checked) {
      const right = type === 'single' ? i === q.answer : q.answer.includes(i);
      const picked = type === 'single' ? v === i : Array.isArray(v) && v.includes(i);
      if (right) return 'right';
      if (picked) return 'wrong';
      return 'dim';
    }
    return (type === 'single' ? v === i : Array.isArray(v) && v.includes(i)) ? 'selected' : '';
  };
  const pick = (i) => {
    if (locked || checked) return;
    if (type === 'single') { onAnswer(i); if (mode === 'practice') onCheck(i); }
    else { const cur = Array.isArray(v) ? v : []; onAnswer(cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]); }
  };
  const name = `q-${k.replace(/[^\w-]/g, '_')}`;
  return html`<div class="stack">
    <fieldset class="opts">
      <legend class="q-prompt" style="margin-bottom:14px;padding:0"><span class="sr-only">Question ${n} of ${total}. </span><${Markdown} src=${q.prompt} class="q-prompt wide" /></legend>
      ${(type === 'single' || type === 'multiple') && order.map((i, pos) => {
        const st = optState(i);
        return html`<label class=${'opt ' + st + (checked || locked ? ' locked' : '')}>
          <input type=${type === 'single' ? 'radio' : 'checkbox'} name=${name} checked=${type === 'single' ? v === i : Array.isArray(v) && v.includes(i)}
            disabled=${checked || locked} onChange=${() => pick(i)} />
          <span class="key">${LETTERS[pos]}</span><span class="txt"><${Markdown} inline src=${q.options[i]} /></span>
          ${st === 'right' && html`<span class="mark" aria-label="correct answer">✓</span>`}${st === 'wrong' && html`<span class="mark" aria-label="your answer, incorrect">✗</span>`}
        </label>`;
      })}
      ${(type === 'numeric' || type === 'text') && html`<label class="field"><span class="label">Your answer</span>
        <input class="input" inputmode=${type === 'numeric' ? 'decimal' : 'text'} value=${v ?? ''} disabled=${checked || locked}
          onInput=${(e) => onAnswer(e.currentTarget.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && mode === 'practice') onCheck(e.currentTarget.value); }} style="max-width:280px" /></label>`}
    </fieldset>
    ${mode === 'practice' && !checked && type !== 'single' && html`<div><button type="button" class="btn" disabled=${!isAnswered(q, v)} onClick=${() => onCheck(v)}>Check</button></div>`}
    ${checked && html`<div class="explain stack tight" aria-live="polite">
      <div class=${isCorrect(q, v) ? 'tone-pass' : 'tone-fail'}><strong>${isCorrect(q, v) ? 'Correct.' : isAnswered(q, v) ? 'Not quite.' : 'Not answered.'}</strong>
        ${!isCorrect(q, v) && html` <span class="muted">Answer: ${correctText(q, order)}</span>`}</div>
      ${q.explanation && html`<${Markdown} src=${q.explanation} class="wide" />`}
    </div>`}
    <${SourceNotes} q=${q} />
  </div>`;
}

// ---------- results ----------
function Results({ session, qmap, onRetake, onReview, onExit, exitLabel }) {
  const sc = useMemo(() => score(session, qmap), [session, qmap]);
  const m = session.marking;
  const mins = Math.round(((session.finishedAt || Date.now()) - session.startedAt) / 60000);
  return html`<section class="panel" aria-label="Results">
    <div class="panel-head"><span class="label">Result · ${session.title}</span></div>
    <div class="panel-body stack">
      <div class="row" style="gap:24px;align-items:flex-end">
        <div><div class="label">Score</div><div class="score-big">${+sc.score.toFixed(2)}<span class="muted" style="font-size:.45em"> / ${sc.max}</span></div></div>
        <dl class="kv">
          <dt>Correct</dt><dd class="tone-pass">${sc.correct}</dd>
          <dt>Wrong</dt><dd class="tone-fail">${sc.wrong}${m.wrong ? ` (−${m.wrong} each)` : ''}</dd>
          <dt>Skipped</dt><dd>${sc.skipped}</dd>
          <dt>Time</dt><dd>${mins < 1 ? 'under a minute' : `${mins} min`}</dd>
        </dl>
      </div>
      <div class="topic-bars">${Object.entries(sc.byTopic).sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total).map(([t, x]) => html`<div class="row">
        <span style="width:170px;flex:none" class="small">${topicLabel(t)}</span>
        <${Bar} value=${x.correct / x.total} tone=${x.correct === x.total ? 'pass' : ''} label=${`${topicLabel(t)}: ${x.correct} of ${x.total}`} />
        <span class="mono muted" style="width:48px;text-align:right">${x.correct}/${x.total}</span></div>`)}</div>
      <div class="row">
        <button type="button" class="btn primary" onClick=${onReview}>Review answers</button>
        ${onRetake && html`<button type="button" class="btn" onClick=${onRetake}>Retake</button>`}
        ${onExit && html`<button type="button" class="btn quiet" onClick=${onExit}>${exitLabel || 'Back'}</button>`}
      </div>
    </div>
  </section>`;
}

function ReviewList({ session, qmap }) {
  const [filter, setFilter] = useState('all');
  const stats = useStore(mcqStats);
  const keys = session.keys.filter((k) => {
    const q = qmap[k]?.q;
    if (!q) return false;
    const v = session.answers[k];
    if (filter === 'wrong') return isAnswered(q, v) && !isCorrect(q, v);
    if (filter === 'skipped') return !isAnswered(q, v);
    return true;
  });
  return html`<section class="panel" aria-label="Review">
    <div class="panel-head"><span class="label grow">Review</span>
      <div class="row">${['all', 'wrong', 'skipped'].map((f) => html`<button type="button" class="chip" aria-pressed=${filter === f ? 'true' : 'false'} onClick=${() => setFilter(f)}>${f}</button>`)}</div></div>
    <ol class="list">${keys.map((k) => {
      const { q } = qmap[k];
      const v = session.answers[k];
      const ok = isCorrect(q, v);
      const order = session.order[k] || [...(q.options || []).keys()];
      return html`<li style="display:block">
        <div class="row" style="margin-bottom:6px"><span class=${'tag ' + (ok ? 'pass' : isAnswered(q, v) ? 'fail' : '')}>Q${session.keys.indexOf(k) + 1} · ${ok ? 'correct' : isAnswered(q, v) ? 'wrong' : 'skipped'}</span>
          <span class="tag">${topicLabel(q.topic || 'general')}</span>
          <button type="button" class="icon-btn quiet small push" aria-pressed=${stats.q[k]?.bookmarked ? 'true' : 'false'} aria-label="Bookmark" onClick=${() => toggleBookmark(k)}><${Icon} name=${stats.q[k]?.bookmarked ? 'bookmarkOn' : 'bookmark'} size=${14} /></button></div>
        <${Markdown} src=${q.prompt} class="wide" />
        <p class="small" style="margin:6px 0 0"><span class="muted">You:</span> ${answerText(q, v, order)}</p>
        ${!ok && html`<p class="small tone-pass" style="margin:2px 0 0"><span class="muted">Answer:</span> ${correctText(q, order)}</p>`}
        ${q.explanation && html`<div class="small muted" style="margin-top:6px"><${Markdown} src=${q.explanation} class="wide" /></div>`}
      </li>`;
    })}</ol>
    ${!keys.length && html`<div class="empty small">Nothing in this filter.</div>`}
  </section>`;
}

// ---------- runner ----------
/**
 * @param {object} p
 * @param {object} p.session    from newSession / loadSession
 * @param {object} p.qmap       key -> {setId, q}
 * @param {(s) => void} p.onChange   persist (called on every change)
 * @param {boolean} [p.embedded]  inside a mock OA: no own submit / results
 */
export function QuizRunner({ session, qmap, onChange, onRetake, onExit, exitLabel, embedded = false }) {
  const s = session;
  const [view, setView] = useState(s.finishedAt ? 'results' : 'quiz');
  const prefs = useStore(settings);
  const stats = useStore(mcqStats);
  const k = s.keys[s.current];
  const item = qmap[k];
  const total = s.keys.length;
  const timed = s.mode === 'test' && s.deadline && !s.finishedAt;
  useTick(1000, !!timed);
  const left = timed ? s.deadline - Date.now() : null;
  const mainRef = useRef();
  const update = (patch) => onChange({ ...s, ...patch });

  const finish = () => {
    const done = { ...s, finishedAt: Date.now() };
    const sc = recordAttempt(done, qmap);
    onChange(done);
    if (!embedded) setView('results');
    return sc;
  };

  useEffect(() => {
    if (timed && left <= 0 && !embedded) { toast('Time is up: the test was submitted'); finish(); }
  }, [timed && left <= 0]);

  const go = (i) => { if (i >= 0 && i < total) { update({ current: i }); requestAnimationFrame(() => mainRef.current?.querySelector('.opt input, .input')?.focus({ preventScroll: true })); } };
  const answer = (v) => update({ answers: { ...s.answers, [k]: v } });
  const check = (v) => {
    const q = item.q;
    if (!isAnswered(q, v)) return;
    recordAnswer(k, isCorrect(q, v));
    onChange({ ...s, answers: { ...s.answers, [k]: v }, checked: { ...s.checked, [k]: true } });
  };
  const flag = () => update({ flagged: { ...s.flagged, [k]: !s.flagged[k] } });

  const submit = async () => {
    const unanswered = s.keys.filter((x) => !isAnswered(qmap[x]?.q || {}, s.answers[x])).length;
    if (unanswered && !(await confirmDialog({ title: 'Submit the test?', body: `${unanswered} question${unanswered === 1 ? ' is' : 's are'} unanswered.`, ok: 'Submit' }))) return;
    finish();
  };

  // Keyboard: 1-9 / A-J pick, arrows move, Enter checks or advances, F flags, B bookmarks.
  useEffect(() => {
    if (view !== 'quiz' || !prefs.mcqShortcuts) return;
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      const t = e.target;
      if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'radio' && t.type !== 'checkbox')) || t?.closest?.('.cm-editor')) return;
      const q = item?.q;
      if (!q) return;
      const order = s.order[k] || [];
      const key = e.key.toUpperCase();
      let pos = /^[1-9]$/.test(e.key) ? +e.key - 1 : LETTERS.indexOf(key);
      if (key.length !== 1) pos = -1;
      if (pos >= 0 && pos < order.length && (q.type || 'single') !== 'numeric' && !(s.mode === 'practice' && s.checked[k])) {
        e.preventDefault();
        const i = order[pos];
        if ((q.type || 'single') === 'single') { answer(i); if (s.mode === 'practice') check(i); }
        else { const cur = Array.isArray(s.answers[k]) ? s.answers[k] : []; answer(cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]); }
      } else if (e.key === 'ArrowRight') { e.preventDefault(); go(s.current + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(s.current - 1); }
      else if (e.key === 'Enter' && t?.tagName !== 'BUTTON') {
        e.preventDefault();
        if (s.mode === 'practice' && !s.checked[k] && isAnswered(q, s.answers[k])) check(s.answers[k]); else go(s.current + 1);
      } else if (key === 'F' && s.mode === 'test') { e.preventDefault(); flag(); }
      else if (key === 'B') { e.preventDefault(); toggleBookmark(k); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (view === 'results' && !embedded) {
    return html`<div class="stack">
      <${Results} session=${s} qmap=${qmap} onRetake=${onRetake} onExit=${onExit} exitLabel=${exitLabel} onReview=${() => setView('review')} />
    </div>`;
  }
  if (view === 'review' && !embedded) {
    return html`<div class="stack">
      <div class="row"><button type="button" class="btn quiet" onClick=${() => setView('results')}><${Icon} name="left" size=${12} /> Results</button></div>
      <${ReviewList} session=${s} qmap=${qmap} />
    </div>`;
  }
  if (!item) return html`<div class="panel"><div class="empty">This quiz has no questions.</div></div>`;

  const answeredCount = s.keys.filter((x) => isAnswered(qmap[x]?.q || {}, s.answers[x])).length;
  const right = s.mode === 'practice' ? s.keys.filter((x) => s.checked[x] && isCorrect(qmap[x].q, s.answers[x])).length : null;
  const checkedCount = s.mode === 'practice' ? Object.keys(s.checked).length : null;
  const allChecked = s.mode === 'practice' && checkedCount === total;
  const bookmarked = !!stats.q[k]?.bookmarked;
  const m = s.marking;

  return html`<div class="quiz">
    <section class="panel" aria-label="Question" ref=${mainRef}>
      <div class="quiz-bar">
        <span class="label">${s.title} · Q ${String(s.current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
        <span class="tag">${topicLabel(item.q.topic || 'general')}</span>
        <span class="push row">
          ${timed && !embedded && html`<span class=${'timer' + (left < 60000 ? ' low' : '')} role="timer" aria-label="Time left">${fmtClock(left)}</span>`}
          ${s.mode === 'test' && html`<button type="button" class="icon-btn quiet small" aria-pressed=${s.flagged[k] ? 'true' : 'false'} onClick=${flag} aria-label="Mark for review (F)" title="Mark for review (F)"><${Icon} name="flag" size=${14} /></button>`}
          <button type="button" class="icon-btn quiet small" aria-pressed=${bookmarked ? 'true' : 'false'} onClick=${() => toggleBookmark(k)} aria-label="Bookmark (B)" title="Bookmark (B)"><${Icon} name=${bookmarked ? 'bookmarkOn' : 'bookmark'} size=${14} /></button>
        </span>
      </div>
      <div class="panel-body roomy stack">
        <${Question} key=${k} q=${item.q} k=${k} n=${s.current + 1} total=${total} session=${s} mode=${s.mode} onAnswer=${answer} onCheck=${check} locked=${!!s.finishedAt} />
        <div class="row between" style="border-top:1px solid var(--rule);padding-top:14px">
          <button type="button" class="btn quiet" disabled=${s.current === 0} onClick=${() => go(s.current - 1)}><${Icon} name="left" size=${12} /> Previous</button>
          <span class="small muted">Marking +${m.correct} / −${Math.abs(m.wrong || 0)}</span>
          ${s.current < total - 1
            ? html`<button type="button" class="btn" onClick=${() => go(s.current + 1)}>Next <${Icon} name="right" size=${12} /></button>`
            : s.mode === 'practice' && !embedded ? html`<button type="button" class="btn primary" onClick=${finish}>Finish</button>`
            : !embedded ? html`<button type="button" class="btn primary" onClick=${submit}>Submit test</button>` : html`<span></span>`}
        </div>
      </div>
    </section>
    <aside class="panel quiz-side" aria-label="Question palette">
      <div class="panel-head"><span class="label grow">${s.mode === 'practice' ? `Practice · ${right}/${checkedCount} right` : `${answeredCount} of ${total} answered`}</span>
        ${timed && embedded && html`<span class="timer">${fmtClock(left)}</span>`}</div>
      <div class="panel-body stack tight">
        <div class="qpal">${s.keys.map((x, i) => {
          const q = qmap[x]?.q || {};
          const done = isAnswered(q, s.answers[x]);
          let cls = '';
          if (s.mode === 'practice' && s.checked[x]) cls = isCorrect(q, s.answers[x]) ? 'right' : 'wrong';
          else if (done) cls = 'answered';
          return html`<button type="button" class=${cls + (i === s.current ? ' current' : '') + (s.flagged[x] ? ' flagged' : '')} onClick=${() => go(i)}
            aria-label=${`Question ${i + 1}${done ? ', answered' : ''}${s.flagged[x] ? ', marked for review' : ''}`} aria-current=${i === s.current ? 'true' : null}>${i + 1}</button>`;
        })}</div>
        <div class="legend">${s.mode === 'practice'
          ? html`<span><i style="background:var(--pass-soft);border-color:var(--pass)"></i>right</span><span><i style="background:var(--fail-soft);border-color:var(--fail)"></i>wrong</span>`
          : html`<span><i style="background:var(--ink);border-color:var(--ink)"></i>answered</span><span><i style="border-radius:50%;background:var(--accent);border-color:var(--accent)"></i>marked</span>`}</div>
        ${!embedded && html`<div class="stack tight" style="margin-top:6px">
          ${s.mode === 'test' ? html`<button type="button" class="btn primary block" onClick=${submit}>Submit test</button>`
            : html`<button type="button" class=${'btn block ' + (allChecked ? 'primary' : '')} onClick=${finish}>${allChecked ? 'See results' : 'End practice'}</button>`}
          ${onExit && html`<button type="button" class="btn quiet block" onClick=${onExit} title="Your answers so far are kept">${exitLabel || 'Leave'}</button>`}
        </div>`}
        ${prefs.mcqShortcuts && html`<p class="small muted keys-hint" style="margin:4px 0 0">Keys: 1–${Math.min(9, (item.q.options || []).length || 4)} or A–${LETTERS[Math.max(0, ((item.q.options || []).length || 4) - 1)]} pick · ← → move · Enter ${s.mode === 'practice' ? 'check / next' : 'next'}${s.mode === 'test' ? ' · F flag' : ''} · B bookmark</p>`}
      </div>
    </aside>
  </div>`;
}
