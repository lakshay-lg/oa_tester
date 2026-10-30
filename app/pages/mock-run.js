// A mock OA in progress: one timer over the collection's problems and MCQ sets, results at the end.
import { html, useEffect, useRef, useState } from 'htm/preact';
import { companyName, loadCollection, loadMcqSet } from '../lib/content.js';
import { href } from '../lib/router.js';
import { load, save, remove } from '../lib/store.js';
import { Icon, useDocumentTitle, useTick, fmtClock, confirmDialog, toast } from '../ui.js';
import { Workspace } from '../workspace/workspace.js';
import { QuizRunner, newSession, loadSession, saveSession, dropSession, qkey, score } from '../quiz/runner.js';
import { VERDICT } from '../../engines/judge.js';
import { mockKey, itemTitle } from './mock.js';

const mcqSid = (colId, setId) => `mock:${colId}:${setId}`;

function problemScore(entry) {
  if (!entry) return { text: 'not submitted', frac: 0, tone: 'muted' };
  const frac = entry.total ? entry.passed / entry.total : 0;
  return { text: `${VERDICT[entry.verdict]?.label || entry.verdict} · ${entry.passed}/${entry.total} tests`, frac, tone: entry.verdict === 'AC' ? 'pass' : 'fail' };
}

function MockResults({ col, session, sets, onRetake }) {
  const rows = col.items.map((it) => {
    if (it.type === 'problem') { const sc = problemScore(session.problems[it.id]); return { it, ...sc }; }
    const s = loadSession(mcqSid(col.id, it.id));
    const set = sets[it.id];
    if (!s || !set) return { it, text: 'not opened', frac: 0, tone: 'muted' };
    const qmap = Object.fromEntries(set.questions.map((q) => [qkey(it.id, q), { setId: it.id, q }]));
    const sc = score(s, qmap);
    return { it, text: `${+sc.score.toFixed(2)} / ${sc.max} · ${sc.correct} right, ${sc.wrong} wrong, ${sc.skipped} skipped`, frac: sc.max ? Math.max(0, sc.score) / sc.max : 0, tone: sc.correct === sc.total ? 'pass' : '' };
  });
  const used = Math.round(((session.finishedAt || Date.now()) - session.startedAt) / 60000);
  const overall = rows.length ? rows.reduce((a, r) => a + r.frac, 0) / rows.length : 0;
  return html`<div class="stack loose">
    <section class="panel"><div class="panel-head"><span class="label grow">Mock finished · ${col.title}</span></div>
      <div class="panel-body stack">
        <div class="row" style="gap:28px;align-items:flex-end">
          <div><div class="label">Overall</div><div class="score-big">${Math.round(overall * 100)}<span class="muted" style="font-size:.45em">%</span></div></div>
          <p class="muted" style="margin:0;max-width:52ch">Each item counts equally: problems by the share of tests your best submission passed, MCQ sets by their marking. Time used: ${used} min${col.durationMin ? ` of ${col.durationMin}` : ''}.</p>
        </div>
        <ul class="list" style="border:1px solid var(--rule);border-radius:var(--radius-sm)">${rows.map((r, i) => html`<li>
          <span class="mono muted">${String(i + 1).padStart(2, '0')}</span>
          <a class="strong" href=${r.it.type === 'problem' ? href(`/p/${r.it.id}`, { list: `oa:${col.id}` }) : href(`/mcq/${r.it.id}`)}>${itemTitle(r.it)}</a>
          <span class=${'push small tone-' + r.tone}>${r.text}</span></li>`)}</ul>
        <div class="row"><button type="button" class="btn primary" onClick=${onRetake}>Take it again</button><a class="btn quiet" href=${href(`/oa/${col.id}`)}>Back to the OA</a></div>
        <p class="small muted" style="margin:0">Open each problem from the list to see hints, the editorial and your mock submissions.</p>
      </div></section>
  </div>`;
}

export function MockRunPage({ id }) {
  const [col, setCol] = useState(null);
  const [sets, setSets] = useState({});
  const [err, setErr] = useState(null);
  const [session, setSession] = useState(() => load(mockKey(id)));
  const [mcqTick, setMcqTick] = useState(0);
  const bar = useRef();
  useDocumentTitle(col ? `Mock · ${col.title}` : 'Mock OA');
  useEffect(() => {
    loadCollection(id).then(async (c) => {
      const ss = {};
      for (const it of c.items) if (it.type === 'mcq') ss[it.id] = await loadMcqSet(it.id);
      setSets(ss);
      setCol(c);
    }, setErr);
  }, [id]);
  const running = session && !session.finishedAt;
  useTick(1000, !!running);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--mockbar-h', `${el.offsetHeight + 10}px`));
    ro.observe(el);
    return () => { ro.disconnect(); document.documentElement.style.removeProperty('--mockbar-h'); };
  }, [!!running, !!col]);
  const persist = (s) => { save(mockKey(id), s); setSession(s); };
  const left = running && session.deadline ? session.deadline - Date.now() : null;

  const finish = (auto = false) => {
    const s = { ...load(mockKey(id)), finishedAt: Date.now() };
    for (const it of col.items) {
      if (it.type !== 'mcq') continue;
      const ms = loadSession(mcqSid(id, it.id));
      if (ms && !ms.finishedAt) saveSession({ ...ms, finishedAt: Date.now() });
    }
    persist(s);
    const solved = col.items.filter((it) => it.type === 'problem' && s.problems[it.id]?.verdict === 'AC').length;
    const coding = col.items.filter((it) => it.type === 'problem').length;
    const list = load('mock-attempts', []) || [];
    list.unshift({ id, at: Date.now(), summary: `${solved}/${coding} problems accepted${col.items.some((i) => i.type === 'mcq') ? ' · MCQs scored' : ''}` });
    save('mock-attempts', list.slice(0, 30));
    if (auto) toast('Time is up: the mock was submitted');
  };
  useEffect(() => { if (running && left != null && left <= 0 && col) finish(true); }, [running && left != null && left <= 0, !!col]);

  if (err) return html`<div class="panel"><div class="empty"><h1 class="display">Mock OA not found</h1><a href="#/oa">All mock OAs</a></div></div>`;
  if (!col) return html`<p class="muted" style="padding:12px">Loading…</p>`;

  const start = () => {
    const now = Date.now();
    for (const it of col.items) {
      if (it.type !== 'mcq') continue;
      const set = sets[it.id];
      dropSession(mcqSid(id, it.id));
      saveSession(newSession({ id: mcqSid(id, it.id), title: set.title, mode: 'test', items: set.questions.map((q) => ({ setId: it.id, q })), marking: set.marking, deadline: col.durationMin ? now + col.durationMin * 60000 : null }));
    }
    persist({ id, startedAt: now, deadline: col.durationMin ? now + col.durationMin * 60000 : null, finishedAt: null, current: 0, problems: {} });
  };
  const retake = async () => {
    if (!(await confirmDialog({ title: 'Start the mock again?', body: 'Your previous result stays in the attempt list; the timer restarts.', ok: 'Start' }))) return;
    remove(mockKey(id));
    setSession(null);
  };

  if (!session) {
    const coding = col.items.filter((i) => i.type === 'problem').length;
    const mcqN = col.items.filter((i) => i.type === 'mcq').reduce((a, i) => a + (sets[i.id]?.questions.length || 0), 0);
    return html`<div class="page" style="padding-top:8px"><section class="panel" style="max-width:760px;margin:0 auto">
      <div class="panel-head tall"><div class="stack tight"><span class="label">Mock OA · ${companyName(col.company)}</span><h1 class="display">${col.title}</h1></div></div>
      <div class="panel-body roomy stack">
        <p style="margin:0">${[coding && `${coding} coding problem${coding === 1 ? '' : 's'}`, mcqN && `${mcqN} MCQs`].filter(Boolean).join(' and ')}${col.durationMin ? `, ${col.durationMin} minutes on one clock` : ', untimed'}.</p>
        <ul style="margin:0;padding-left:20px" class="small">
          <li>Hints and editorials are hidden until you finish.</li>
          <li>Submit problems as often as you like: the best submission counts, scored by the share of tests passed.</li>
          <li>MCQ answers are not shown until the end${col.items.some((i) => i.type === 'mcq') ? '; the paper’s marking applies' : ''}.</li>
          <li>The timer keeps running if you close the tab. When it reaches zero, everything is submitted.</li>
        </ul>
        ${col.platform && html`<p class="small muted" style="margin:0">Original platform: ${col.platform}</p>`}
        <div class="row"><button type="button" class="btn primary" onClick=${start}>Start now</button><a class="btn quiet" href=${href(`/oa/${id}`)}>Not yet</a></div>
      </div></section></div>`;
  }
  if (session.finishedAt) return html`<div class="page" style="padding-top:8px"><${MockResults} col=${col} session=${session} sets=${sets} onRetake=${retake} /></div>`;

  const cur = col.items[session.current] || col.items[0];
  const onSubmit = (pid, sm, lang) => {
    const s = load(mockKey(id));
    if (!s || s.finishedAt) return;
    const prev = s.problems[pid];
    const better = !prev || (sm.passed ?? 0) > (prev.passed ?? 0) || (sm.verdict === 'AC' && prev.verdict !== 'AC');
    if (better) persist({ ...s, problems: { ...s.problems, [pid]: { verdict: sm.verdict, passed: sm.passed ?? 0, total: sm.total ?? 0, lang, at: Date.now() } } });
  };
  const mcqSession = cur.type === 'mcq' ? loadSession(mcqSid(id, cur.id)) : null;
  const qmap = cur.type === 'mcq' && sets[cur.id] ? Object.fromEntries(sets[cur.id].questions.map((q) => [qkey(cur.id, q), { setId: cur.id, q }])) : null;
  return html`<div>
    <div class="mock-bar" ref=${bar}>
      <span class="label">${col.title}</span>
      <div class="mock-items" role="tablist" aria-label="Items">${col.items.map((it, i) => {
        const p = it.type === 'problem' ? session.problems[it.id] : null;
        const cls = p ? (p.verdict === 'AC' ? 'done' : 'tried') : '';
        return html`<button type="button" role="tab" class=${'mock-item ' + cls} aria-current=${i === session.current ? 'true' : null} aria-selected=${i === session.current ? 'true' : 'false'}
          onClick=${() => persist({ ...session, current: i })}>${it.type === 'mcq' ? 'MCQ' : `Q${col.items.slice(0, i + 1).filter((x) => x.type === 'problem').length}`} · ${itemTitle(it)}${p?.verdict === 'AC' ? ' ✓' : ''}</button>`;
      })}</div>
      <span class="push row">
        ${left != null && html`<span class=${'timer' + (left < 5 * 60000 ? ' low' : '')} role="timer" aria-label="Time left"><${Icon} name="clock" size=${14} /> ${fmtClock(left)}</span>`}
        <button type="button" class="btn primary small" onClick=${async () => { if (await confirmDialog({ title: 'Finish the mock?', body: 'Your best submissions and MCQ answers are scored now.', ok: 'Finish' })) finish(); }}>Finish</button>
      </span>
    </div>
    ${cur.type === 'problem' && html`<${Workspace} key=${cur.id} id=${cur.id} mock=${{ onSubmit }} />`}
    ${cur.type === 'mcq' && mcqSession && qmap && html`<div style="padding:0 0 16px" data-v=${mcqTick}><${QuizRunner} key=${cur.id} session=${mcqSession} qmap=${qmap} embedded
      onChange=${(s) => { saveSession(s); setMcqTick((t) => t + 1); }} /></div>`}
  </div>`;
}
