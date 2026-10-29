// Type grammar for function-signature problems.
//   scalar   int | long | double | bool | char | string
//   arrays   T[]  (any depth: int[][], string[] ...)
//   special  ListNode | TreeNode (int payloads, LeetCode encoding)
//   maps     map<K,V> (ordered, std::map) | hashmap<K,V> (std::unordered_map); JSON form [[k, v], ...]
//   pairs    pair<A,B>; JSON form [a, b]
//   void     return type only (use with signature.outputParam for in-place problems)

const SCALARS = new Set(['int', 'long', 'double', 'bool', 'char', 'string', 'void']);

export function parseType(src) {
  const tokens = String(src).replace(/\s+/g, '').match(/[A-Za-z_][A-Za-z0-9_]*|\[\]|[<>,]/g) || [];
  let i = 0;
  const fail = (msg) => { throw new Error(`Bad type "${src}": ${msg}`); };
  const one = () => {
    const name = tokens[i++];
    if (!name) fail('unexpected end');
    let t;
    if (SCALARS.has(name)) t = { k: name };
    else if (name === 'ListNode') t = { k: 'listnode' };
    else if (name === 'TreeNode') t = { k: 'treenode' };
    else if (name === 'map' || name === 'hashmap' || name === 'pair') {
      if (tokens[i++] !== '<') fail('expected <');
      const a = one();
      if (tokens[i++] !== ',') fail('expected ,');
      const b = one();
      if (tokens[i++] !== '>') fail('expected >');
      t = name === 'pair' ? { k: 'pair', a, b } : { k: name, key: a, val: b };
    } else fail(`unknown type "${name}"`);
    while (tokens[i] === '[]') { i++; t = { k: 'list', of: t }; }
    return t;
  };
  const t = one();
  if (i !== tokens.length) fail('trailing tokens');
  return t;
}

export function typeToString(t) {
  switch (t.k) {
    case 'list': return typeToString(t.of) + '[]';
    case 'listnode': return 'ListNode';
    case 'treenode': return 'TreeNode';
    case 'map': case 'hashmap': return `${t.k}<${typeToString(t.key)},${typeToString(t.val)}>`;
    case 'pair': return `pair<${typeToString(t.a)},${typeToString(t.b)}>`;
    default: return t.k;
  }
}

export const usesType = (t, k) => t.k === k || (t.of && usesType(t.of, k)) || (t.key && usesType(t.key, k)) ||
  (t.val && usesType(t.val, k)) || (t.a && usesType(t.a, k)) || (t.b && usesType(t.b, k));

export const hasDouble = (t) => usesType(t, 'double');

/** C++ spelling. `longName` is 'long long' for harness code and 'long' when a problem keeps HackerRank-style stubs. */
export function cppType(t, longName = 'long long') {
  switch (t.k) {
    case 'int': case 'double': case 'bool': case 'char': case 'void': return t.k;
    case 'long': return longName;
    case 'string': return 'string';
    case 'list': {
      const inner = cppType(t.of, longName);
      return `vector<${inner}${inner.endsWith('>') ? ' ' : ''}>`;
    }
    case 'listnode': return 'ListNode*';
    case 'treenode': return 'TreeNode*';
    case 'map': return `map<${cppType(t.key, longName)}, ${cppType(t.val, longName)}>`;
    case 'hashmap': return `unordered_map<${cppType(t.key, longName)}, ${cppType(t.val, longName)}>`;
    case 'pair': return `pair<${cppType(t.a, longName)}, ${cppType(t.b, longName)}>`;
  }
  throw new Error('cppType: ' + t.k);
}

export function pyType(t) {
  switch (t.k) {
    case 'int': case 'long': return 'int';
    case 'double': return 'float';
    case 'bool': return 'bool';
    case 'char': case 'string': return 'str';
    case 'void': return 'None';
    case 'list': return `List[${pyType(t.of)}]`;
    case 'listnode': return 'Optional[ListNode]';
    case 'treenode': return 'Optional[TreeNode]';
    case 'map': case 'hashmap': return `Dict[${pyType(t.key)}, ${pyType(t.val)}]`;
    case 'pair': return `Tuple[${pyType(t.a)}, ${pyType(t.b)}]`;
  }
  throw new Error('pyType: ' + t.k);
}

const INT_MIN = -2147483648, INT_MAX = 2147483647;
const LL_MIN = -(2n ** 63n), LL_MAX = 2n ** 63n - 1n;
const isInt = (v) => (typeof v === 'number' && Number.isInteger(v)) || typeof v === 'bigint';

/** Returns null when `v` fits type `t`, else a message naming the offending path. */
export function checkValue(t, v, path = 'value') {
  const bad = (what) => `${path}: expected ${what}, got ${typeof v === 'bigint' ? v.toString() : JSON.stringify(v)?.slice(0, 60)}`;
  switch (t.k) {
    case 'int': return isInt(v) && v >= INT_MIN && v <= INT_MAX ? null : bad('32-bit int');
    case 'long': return isInt(v) && BigInt(v) >= LL_MIN && BigInt(v) <= LL_MAX ? null : bad('64-bit int');
    case 'double': return typeof v === 'number' || typeof v === 'bigint' ? null : bad('number');
    case 'bool': return typeof v === 'boolean' ? null : bad('boolean');
    case 'char': return typeof v === 'string' && v.length === 1 ? null : bad('1-character string');
    case 'string': return typeof v === 'string' ? null : bad('string');
    case 'void': return null;
    case 'list':
      if (!Array.isArray(v)) return bad('array');
      for (let i = 0; i < v.length; i++) { const e = checkValue(t.of, v[i], `${path}[${i}]`); if (e) return e; }
      return null;
    case 'listnode':
      if (!Array.isArray(v)) return bad('array of ints');
      for (let i = 0; i < v.length; i++) { const e = checkValue({ k: 'int' }, v[i], `${path}[${i}]`); if (e) return e; }
      return null;
    case 'treenode':
      if (!Array.isArray(v)) return bad('level-order array');
      for (let i = 0; i < v.length; i++) { if (v[i] === null) continue; const e = checkValue({ k: 'int' }, v[i], `${path}[${i}]`); if (e) return e; }
      if (v.length && v[0] === null) return `${path}: root cannot be null (use [] for an empty tree)`;
      return null;
    case 'map': case 'hashmap':
      if (!Array.isArray(v)) return bad('[[key, value], ...] pairs');
      for (let i = 0; i < v.length; i++) {
        if (!Array.isArray(v[i]) || v[i].length !== 2) return `${path}[${i}]: expected [key, value]`;
        const e = checkValue(t.key, v[i][0], `${path}[${i}][0]`) || checkValue(t.val, v[i][1], `${path}[${i}][1]`);
        if (e) return e;
      }
      return null;
    case 'pair':
      if (!Array.isArray(v) || v.length !== 2) return bad('[a, b]');
      return checkValue(t.a, v[0], `${path}[0]`) || checkValue(t.b, v[1], `${path}[1]`);
  }
  return `${path}: unknown type`;
}

/** Default return expression used in starter stubs. */
export function cppDefault(t) {
  switch (t.k) {
    case 'int': case 'long': return '0';
    case 'double': return '0.0';
    case 'bool': return 'false';
    case 'char': return "'a'";
    case 'string': return '""';
    case 'listnode': case 'treenode': return 'nullptr';
    case 'void': return null;
    default: return '{}';
  }
}

export function pyDefault(t) {
  switch (t.k) {
    case 'int': case 'long': return '0';
    case 'double': return '0.0';
    case 'bool': return 'False';
    case 'char': return "'a'";
    case 'string': return "''";
    case 'listnode': case 'treenode': return 'None';
    case 'void': return null;
    case 'map': case 'hashmap': return '{}';
    default: return '[]';
  }
}

/** Normalises a signature from problem.json into parsed form. */
export function parseSignature(sig) {
  if (!sig) throw new Error('missing signature');
  const params = (sig.params || []).map((p) => ({ ...p, t: parseType(p.type) }));
  return { ...sig, params, ret: parseType(sig.returns || 'void') };
}

/** Normalises a design (class with methods) spec from problem.json. */
export function parseDesign(d) {
  if (!d || !d.className || !d.methods) throw new Error('design needs className and methods');
  const params = (ps) => (ps || []).map((p) => ({ ...p, t: parseType(p.type) }));
  const methods = Object.fromEntries(Object.entries(d.methods).map(([name, m]) => [name, { ...m, params: params(m.params), ret: parseType(m.returns || 'void') }]));
  return { ...d, ctor: { ...(d.ctor || {}), params: params(d.ctor?.params) }, methods };
}

/** Parsed signature for any coding mode (null for stdio). */
export function signatureOf(problem) {
  if (problem.mode === 'function') return parseSignature(problem.signature);
  if (problem.mode === 'design') return parseDesign(problem.design);
  return null;
}

/** Spec object handed to the Python runner (plain JSON, types as strings). */
export function pythonSpec(problem) {
  if (problem.mode === 'design') {
    const d = problem.design;
    return { className: d.className, ctor: { params: d.ctor?.params || [] }, methods: d.methods };
  }
  const s = problem.signature;
  return { style: s.style || 'function', name: s.name, params: s.params, returns: s.returns || 'void', outputParam: s.outputParam ?? 0 };
}
