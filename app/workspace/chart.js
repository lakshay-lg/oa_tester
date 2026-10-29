// Runtime against input size on log-log axes, with guide curves for the expected complexity and for
// a slower class, so a quadratic solution is visibly steeper than an n log n one.
import { html } from 'htm/preact';
import { MODELS, orderOf } from '../../judge/complexity.js';
import { formatMs } from '../../judge/display.js';

const W = 360, H = 180, L = 46, R = 70, T = 12, B = 26;
const kfmt = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}k` : String(n));
const lg = (v) => Math.log10(Math.max(v, 0.01));

export function ScalingChart({ points, expected, fitted }) {
  const pts = points.filter((p) => p.ms != null && p.ms > 0 && p.n > 0);
  if (pts.length < 2) return null;
  const anchor = pts[0];
  const curve = (order) => {
    const m = MODELS.find((x) => x.order === order);
    if (!m) return null;
    const c = anchor.ms / m.f(anchor.n);
    return { label: m.label, g: pts.map((p) => ({ n: p.n, ms: c * m.f(p.n) })) };
  };
  const guides = [];
  const expOrder = orderOf(expected);
  if (expOrder != null) guides.push({ ...curve(expOrder), kind: 'expected' });
  const worse = expOrder != null ? Math.max(expOrder + 2, 6) : 6;
  if (worse <= 8 && orderOf(fitted) !== worse) guides.push({ ...curve(worse), kind: 'worse' });

  const xs = pts.map((p) => lg(p.n));
  const ys = [...pts.map((p) => lg(p.ms)), ...guides.flatMap((g) => g.g.map((p) => lg(p.ms)))];
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (y1 - y0 < 0.6) { const mid = (y0 + y1) / 2; y0 = mid - 0.3; y1 = mid + 0.3; }
  const sx = (n) => L + ((lg(n) - x0) / (x1 - x0 || 1)) * (W - L - R);
  const sy = (ms) => H - B - ((lg(ms) - y0) / (y1 - y0 || 1)) * (H - T - B);
  const path = (g) => g.map((p, i) => `${i ? 'L' : 'M'}${sx(p.n).toFixed(1)},${sy(p.ms).toFixed(1)}`).join(' ');

  // Right-hand labels (measured + guides), nudged apart so they never overlap.
  const last = pts[pts.length - 1];
  const labels = [{ y: sy(last.ms), text: 'yours', cls: 'measured' },
    ...guides.map((g) => ({ y: sy(g.g[g.g.length - 1].ms), text: g.label, cls: g.kind }))];
  labels.sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 11) labels[i].y = labels[i - 1].y + 11;
  for (const l of labels) l.y = Math.min(H - B, Math.max(T + 4, l.y));
  const color = { measured: 'var(--accent)', expected: 'var(--pass)', worse: 'var(--muted)' };
  const desc = `Runtime against input size on log scales: ${pts.map((p) => `${formatMs(p.ms)} at n = ${kfmt(p.n)}`).join(', ')}.`;

  return html`<svg class="chart" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${desc}>
    <line x1=${L} y1=${H - B} x2=${W - R} y2=${H - B} stroke="var(--rule)" />
    <line x1=${L} y1=${T} x2=${L} y2=${H - B} stroke="var(--rule)" />
    <text x=${L - 5} y=${T + 4} text-anchor="end">${formatMs(10 ** y1).replace(' ', '')}</text>
    <text x=${L - 5} y=${H - B} text-anchor="end">${formatMs(10 ** y0).replace(' ', '')}</text>
    ${guides.map((g) => html`<path d=${path(g.g)} fill="none" stroke=${color[g.kind]} stroke-width="1.2" stroke-dasharray=${g.kind === 'expected' ? '2 3' : '5 4'} />`)}
    <path d=${path(pts)} fill="none" stroke="var(--accent)" stroke-width="2" />
    ${pts.map((p) => html`<circle cx=${sx(p.n)} cy=${sy(p.ms)} r="3" fill="var(--accent)" />`)}
    ${pts.map((p) => html`<text x=${sx(p.n)} y=${H - B + 13} text-anchor="middle">${kfmt(p.n)}</text>`)}
    ${labels.map((l) => html`<text x=${W - R + 6} y=${l.y + 3} style=${`fill:${color[l.cls]}`}>${l.text}</text>`)}
  </svg>`;
}
