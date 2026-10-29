// Lossless JSON for judge data.
// Integers outside the safe range parse to BigInt so 64-bit answers survive the round trip;
// everything else matches JSON.parse. `stringify` writes BigInt as plain digits.

export function parse(text) {
  let i = 0;
  const n = text.length;

  const fail = (msg) => {
    throw new SyntaxError(`${msg} at offset ${i}`);
  };
  const ws = () => {
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 32 || c === 10 || c === 13 || c === 9) i++;
      else break;
    }
  };
  const NUM = /-?(?:0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/y;

  const str = () => {
    const start = i;
    i++;
    let escaped = false;
    while (i < n) {
      const c = text[i];
      if (c === '\\') { escaped = true; i += 2; continue; }
      if (c === '"') break;
      i++;
    }
    if (i >= n) fail('Unterminated string');
    i++;
    const raw = text.slice(start, i);
    return escaped ? JSON.parse(raw) : raw.slice(1, -1);
  };

  const value = () => {
    ws();
    const c = text[i];
    if (c === '{') {
      i++;
      const obj = {};
      ws();
      if (text[i] === '}') { i++; return obj; }
      for (;;) {
        ws();
        if (text[i] !== '"') fail('Expected key');
        const k = str();
        ws();
        if (text[i] !== ':') fail('Expected ":"');
        i++;
        obj[k] = value();
        ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; return obj; }
        fail('Expected "," or "}"');
      }
    }
    if (c === '[') {
      i++;
      const arr = [];
      ws();
      if (text[i] === ']') { i++; return arr; }
      for (;;) {
        arr.push(value());
        ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; return arr; }
        fail('Expected "," or "]"');
      }
    }
    if (c === '"') return str();
    if (text.startsWith('true', i)) { i += 4; return true; }
    if (text.startsWith('false', i)) { i += 5; return false; }
    if (text.startsWith('null', i)) { i += 4; return null; }
    NUM.lastIndex = i;
    const m = NUM.exec(text);
    if (!m) fail('Unexpected token');
    i = NUM.lastIndex;
    const s = m[0];
    if (!m[1] && !m[2]) {
      const v = Number(s);
      return Number.isSafeInteger(v) ? v : BigInt(s);
    }
    return Number(s);
  };

  const v = value();
  ws();
  if (i !== n) fail('Trailing characters');
  return v;
}

export function stringify(v) {
  if (v === null || v === undefined) return 'null';
  switch (typeof v) {
    case 'bigint': return v.toString();
    case 'number':
      if (!Number.isFinite(v)) return JSON.stringify(String(v));
      if (Object.is(v, -0)) return '0';
      return JSON.stringify(v);
    case 'boolean': return v ? 'true' : 'false';
    case 'string': return JSON.stringify(v);
  }
  if (Array.isArray(v)) {
    let out = '[';
    for (let k = 0; k < v.length; k++) {
      if (k) out += ',';
      out += stringify(v[k]);
    }
    return out + ']';
  }
  if (typeof v === 'object') {
    const keys = Object.keys(v);
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + stringify(v[k])).join(',') + '}';
  }
  throw new TypeError(`Cannot serialise ${typeof v}`);
}

const isScalar = (x) => x === null || typeof x !== 'object';

function oneLine(v) {
  if (Array.isArray(v)) return '[' + v.map(oneLine).join(', ') + ']';
  if (v && typeof v === 'object') {
    const keys = Object.keys(v);
    return keys.length ? '{ ' + keys.map((k) => JSON.stringify(k) + ': ' + oneLine(v[k])).join(', ') + ' }' : '{}';
  }
  return stringify(v);
}

// Readable form for files written by the tools: short values and arrays of scalars stay on one line.
export function pretty(v, indent = 2, depth = 0) {
  const pad = ' '.repeat(indent * (depth + 1));
  const end = ' '.repeat(indent * depth);
  if (isScalar(v)) return stringify(v);
  const flat = oneLine(v);
  if (flat.length <= 100 || (Array.isArray(v) && v.every(isScalar))) return flat;
  if (Array.isArray(v)) return '[\n' + v.map((x) => pad + pretty(x, indent, depth + 1)).join(',\n') + '\n' + end + ']';
  const keys = Object.keys(v);
  return '{\n' + keys.map((k) => pad + JSON.stringify(k) + ': ' + pretty(v[k], indent, depth + 1)).join(',\n') + '\n' + end + '}';
}

export const isInteger = (x) => typeof x === 'bigint' || (typeof x === 'number' && Number.isInteger(x));
export const isNumber = (x) => typeof x === 'bigint' || typeof x === 'number';
