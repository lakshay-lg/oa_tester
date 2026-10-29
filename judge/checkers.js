// Output comparison. Function-mode values arrive as lossless JSON values (see json.js);
// stdio outputs arrive as raw text.
import { stringify, isNumber, isInteger } from './json.js';

const DEFAULT_TOL = 1e-6;

function numEq(a, b, tol) {
  if (isInteger(a) && isInteger(b) && !tol) return BigInt(a) === BigInt(b);
  const x = Number(a), y = Number(b);
  if (x === y) return true;
  if (!tol) return false;
  const d = Math.abs(x - y);
  return d <= tol.abs || d <= tol.rel * Math.max(Math.abs(x), Math.abs(y));
}

const show = (v) => {
  const s = stringify(v);
  return s.length > 80 ? s.slice(0, 77) + '...' : s;
};

/** First difference between a and b, or null when equal. */
export function diff(a, b, tol, path = '') {
  if (isNumber(a) && isNumber(b)) return numEq(a, b, tol) ? null : `${path || 'value'}: expected ${show(a)}, got ${show(b)}`;
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) return `${path || 'value'}: expected an array, got ${show(b)}`;
    const m = Math.min(a.length, b.length);
    for (let i = 0; i < m; i++) {
      const d = diff(a[i], b[i], tol, `${path}[${i}]`);
      if (d) return d;
    }
    if (a.length !== b.length) return `${path || 'value'}: expected ${a.length} items, got ${b.length}`;
    return null;
  }
  if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return `${path || 'value'}: expected an object, got ${show(b)}`;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const d = diff(a[k], b[k], tol, `${path}.${k}`);
      if (d) return d;
    }
    return null;
  }
  return a === b ? null : `${path || 'value'}: expected ${show(a)}, got ${show(b)}`;
}

const canonSort = (arr) => arr.slice().sort((x, y) => { const a = stringify(x), b = stringify(y); return a < b ? -1 : a > b ? 1 : 0; });

function deepSort(v) {
  if (!Array.isArray(v)) return v;
  return canonSort(v.map(deepSort));
}

/** Puts map outputs (pair lists) in key order so unordered_map iteration order never matters. */
function normaliseByType(t, v) {
  if (!t || v === null || v === undefined) return v;
  switch (t.k) {
    case 'map': case 'hashmap':
      return Array.isArray(v) ? canonSort(v.map((p) => (Array.isArray(p) ? [normaliseByType(t.key, p[0]), normaliseByType(t.val, p[1])] : p))) : v;
    case 'list': return Array.isArray(v) ? v.map((x) => normaliseByType(t.of, x)) : v;
    case 'pair': return Array.isArray(v) ? [normaliseByType(t.a, v[0]), normaliseByType(t.b, v[1])] : v;
    default: return v;
  }
}

function tolerance(checker, retType) {
  if (checker && checker.type === 'float') return { abs: checker.abs ?? DEFAULT_TOL, rel: checker.rel ?? DEFAULT_TOL };
  if (retType && JSON.stringify(retType).includes('"double"')) return { abs: checker?.abs ?? DEFAULT_TOL, rel: checker?.rel ?? DEFAULT_TOL };
  return null;
}

/** Compare a function-mode result with the expected value. Custom checkers are handled by the caller. */
export function checkValueOutput(expected, actual, checker = { type: 'exact' }, retType = null) {
  const tol = tolerance(checker, retType);
  let e = normaliseByType(retType, expected);
  let a = normaliseByType(retType, actual);
  if (checker?.type === 'unordered') {
    if (!Array.isArray(a)) return { ok: false, message: `expected an array, got ${show(a)}` };
    e = canonSort(e); a = canonSort(a);
  } else if (checker?.type === 'unordered-nested') {
    e = deepSort(e); a = deepSort(a);
  }
  const d = diff(e, a, tol);
  return d ? { ok: false, message: d } : { ok: true };
}

const tokensOf = (s) => s.split(/\s+/).filter(Boolean);

/** Compare program output text with the expected text. */
export function checkTextOutput(expected, actual, checker = { type: 'tokens' }) {
  const type = checker?.type || 'tokens';
  if (type === 'exact') {
    if (expected === actual) return { ok: true };
    return { ok: false, message: 'output differs byte-for-byte from the expected output' };
  }
  if (type === 'lines') {
    const clean = (s) => { const l = s.replace(/\r/g, '').split('\n').map((x) => x.trimEnd()); while (l.length && l[l.length - 1] === '') l.pop(); return l; };
    const e = clean(expected), a = clean(actual);
    for (let i = 0; i < Math.max(e.length, a.length); i++) {
      if (e[i] !== a[i]) {
        if (i >= a.length) return { ok: false, message: `missing line ${i + 1}: expected "${e[i]}"` };
        if (i >= e.length) return { ok: false, message: `extra line ${i + 1}: "${a[i].slice(0, 80)}"` };
        return { ok: false, message: `line ${i + 1}: expected "${e[i].slice(0, 80)}", got "${a[i].slice(0, 80)}"` };
      }
    }
    return { ok: true };
  }
  const tol = type === 'float' ? { abs: checker.abs ?? DEFAULT_TOL, rel: checker.rel ?? DEFAULT_TOL } : null;
  const e = tokensOf(expected), a = tokensOf(actual);
  for (let i = 0; i < Math.min(e.length, a.length); i++) {
    if (e[i] === a[i]) continue;
    if (tol && !Number.isNaN(Number(e[i])) && !Number.isNaN(Number(a[i])) && numEq(Number(e[i]), Number(a[i]), tol)) continue;
    return { ok: false, message: `token ${i + 1}: expected "${e[i].slice(0, 60)}", got "${a[i].slice(0, 60)}"` };
  }
  if (e.length !== a.length) {
    return { ok: false, message: a.length < e.length ? `output ended after ${a.length} tokens; expected ${e.length}` : `expected ${e.length} tokens, got ${a.length} (extra: "${a[e.length].slice(0, 40)}")` };
  }
  return { ok: true };
}

/** Text normal form used for hashing stdio outputs (tokens joined by single spaces). */
export const normaliseText = (s, checker = { type: 'tokens' }) => {
  if (checker?.type === 'exact') return s;
  if (checker?.type === 'lines') { const l = s.replace(/\r/g, '').split('\n').map((x) => x.trimEnd()); while (l.length && l[l.length - 1] === '') l.pop(); return l.join('\n'); }
  return tokensOf(s).join(' ');
};

/** SQL result sets: {columns: [...], rows: [[...]]}. Row order matters only when `ordered`. */
export function checkSqlOutput(expected, actual, { ordered = false, checkColumnNames = false } = {}) {
  const ec = expected.columns || [], ac = actual.columns || [];
  if (ec.length !== ac.length) return { ok: false, message: `expected ${ec.length} column(s) (${ec.join(', ')}), got ${ac.length} (${ac.join(', ')})` };
  if (checkColumnNames) {
    for (let i = 0; i < ec.length; i++) {
      if (String(ec[i]).toLowerCase() !== String(ac[i]).toLowerCase()) return { ok: false, message: `column ${i + 1}: expected name "${ec[i]}", got "${ac[i]}"` };
    }
  }
  let er = expected.rows || [], ar = actual.rows || [];
  if (er.length !== ar.length) return { ok: false, message: `expected ${er.length} row(s), got ${ar.length}` };
  if (!ordered) { er = canonSort(er); ar = canonSort(ar); }
  const d = diff(er, ar, { abs: 1e-6, rel: 1e-9 }, 'rows');
  return d ? { ok: false, message: d } : { ok: true };
}

export async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Checkers whose verdict depends only on a canonical form, so a stored hash is enough. */
export const hashable = (checker, retType) => {
  const type = checker?.type || 'exact';
  if (type === 'custom' || type === 'float') return false;
  if (retType && JSON.stringify(retType).includes('"double"')) return false;
  return true;
};

/** Canonical text of a value under its checker (what gets hashed for large expected outputs). */
export function canonicalValueText(v, checker, retType) {
  let x = normaliseByType(retType, v);
  if (checker?.type === 'unordered' && Array.isArray(x)) x = canonSort(x);
  else if (checker?.type === 'unordered-nested') x = deepSort(x);
  return stringify(x);
}
