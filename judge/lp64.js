// The browser compiles C++ for wasm32, where `long` is 32 bits. Online judges run LP64 Linux, where
// `long` is 64 bits, and HackerRank-style stubs use `long` for 64-bit answers. This rewrites the user's
// source so `long` behaves as on Linux: lone `long` becomes `long long`, LONG_MAX and friends switch to
// their long long versions, and printf-style %ld specifiers inside string literals become %lld.
// Line numbers never change, so compiler diagnostics still point at the right line.

const IDENT_SWAPS = {
  LONG_MAX: 'LLONG_MAX', LONG_MIN: 'LLONG_MIN', ULONG_MAX: 'ULLONG_MAX',
  stol: 'stoll', stoul: 'stoull', labs: 'llabs', strtol: 'strtoll', strtoul: 'strtoull', atol: 'atoll',
};
const FORMAT_LONG = /%([-+ #0]*(?:\d+|\*)?(?:\.(?:\d+|\*))?)l([diuoxX])/g;

function scan(src) {
  // Splits source into tokens: {t: 'id'|'str'|'other'|'ws', s}
  const out = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    // comments
    if (c === '/' && src[i + 1] === '/') {
      let j = src.indexOf('\n', i);
      if (j < 0) j = n;
      out.push({ t: 'ws', s: src.slice(i, j) }); i = j; continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      let j = src.indexOf('*/', i + 2);
      j = j < 0 ? n : j + 2;
      out.push({ t: 'ws', s: src.slice(i, j) }); i = j; continue;
    }
    if (/\s/.test(c)) {
      let j = i + 1;
      while (j < n && /\s/.test(src[j])) j++;
      out.push({ t: 'ws', s: src.slice(i, j) }); i = j; continue;
    }
    // raw string literal R"delim( ... )delim" (optionally with an encoding prefix already consumed as ident)
    if (c === 'R' && src[i + 1] === '"') {
      const open = src.indexOf('(', i + 2);
      if (open > 0) {
        const delim = src.slice(i + 2, open);
        const close = src.indexOf(')' + delim + '"', open + 1);
        const j = close < 0 ? n : close + delim.length + 2;
        out.push({ t: 'raw', s: src.slice(i, j) }); i = j; continue;
      }
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
      j = Math.min(n, j + 1);
      out.push({ t: c === '"' ? 'str' : 'chr', s: src.slice(i, j) }); i = j; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i + 1;
      while (j < n) {
        const d = src[j];
        if (/[0-9A-Za-z_.']/.test(d)) { j++; continue; }
        if ((d === '+' || d === '-') && /[eEpP]/.test(src[j - 1])) { j++; continue; }
        break;
      }
      out.push({ t: 'other', s: src.slice(i, j) }); i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
      out.push({ t: 'id', s: src.slice(i, j) }); i = j; continue;
    }
    out.push({ t: 'other', s: c }); i++;
  }
  return out;
}

export function rewriteLong(src) {
  const toks = scan(src);
  const sig = [];
  toks.forEach((tk, idx) => { if (tk.t !== 'ws') sig.push(idx); });
  let changed = false;
  for (let k = 0; k < sig.length; k++) {
    const tk = toks[sig[k]];
    if (tk.t === 'id') {
      if (tk.s === 'long') {
        const prev = k > 0 ? toks[sig[k - 1]].s : '';
        const next = k + 1 < sig.length ? toks[sig[k + 1]].s : '';
        if (prev !== 'long' && next !== 'long' && next !== 'double') { tk.s = 'long long'; changed = true; }
      } else if (Object.hasOwn(IDENT_SWAPS, tk.s)) {
        tk.s = IDENT_SWAPS[tk.s]; changed = true;
      }
    } else if (tk.t === 'str' && tk.s.includes('%')) {
      const s = tk.s.replace(FORMAT_LONG, '%$1ll$2');
      if (s !== tk.s) { tk.s = s; changed = true; }
    }
  }
  return { code: toks.map((t) => t.s).join(''), changed };
}
