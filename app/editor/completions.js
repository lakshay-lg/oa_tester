// Curated completions: the STL / standard-library names that come up in OA problems, with short
// signatures and notes, plus snippets for the usual boilerplate. Words already in the buffer are offered too.
import { snippetCompletion as snip, ifNotIn } from '@codemirror/autocomplete';

const fn = (label, detail, info, boost = 0) => ({ label, detail, info, type: 'function', boost });
const ty = (label, info) => ({ label, type: 'type', info });
const kw = (label) => ({ label, type: 'keyword' });
const cst = (label, info) => ({ label, type: 'constant', info });

// ---------- C++ ----------
const CPP_KEYWORDS = ['auto', 'break', 'case', 'catch', 'class', 'const', 'constexpr', 'continue', 'default', 'delete', 'do', 'else', 'enum', 'false', 'for', 'friend', 'if', 'inline', 'mutable', 'namespace', 'new', 'nullptr', 'operator', 'private', 'protected', 'public', 'return', 'sizeof', 'static', 'static_cast', 'struct', 'switch', 'template', 'this', 'true', 'typedef', 'typename', 'unsigned', 'using', 'virtual', 'void', 'while', 'signed', 'short', 'long', 'int', 'double', 'float', 'char', 'bool'].map(kw);

const CPP_TYPES = [
  ty('vector', 'Dynamic array. push_back amortised O(1), random access O(1).'),
  ty('string', 'std::string. += amortised O(1), substr O(len), find O(n·m).'),
  ty('pair', 'pair<A, B> with .first / .second; compares lexicographically.'),
  ty('tuple', 'tuple<...>; read with get<i>(t) or structured bindings.'),
  ty('map', 'Ordered map (red-black tree): insert / find / erase O(log n).'),
  ty('set', 'Ordered set: insert / find / erase / lower_bound O(log n).'),
  ty('multiset', 'Ordered multiset. erase(it) removes one copy; erase(value) removes all.'),
  ty('multimap', 'Ordered map allowing duplicate keys.'),
  ty('unordered_map', 'Hash map: O(1) average. Call reserve(n) for large inputs.'),
  ty('unordered_set', 'Hash set: O(1) average.'),
  ty('priority_queue', 'Max-heap by default. Min-heap: priority_queue<T, vector<T>, greater<T>>.'),
  ty('queue', 'FIFO queue: push / front / pop.'),
  ty('deque', 'Double-ended queue: push/pop at both ends O(1).'),
  ty('stack', 'LIFO stack: push / top / pop.'),
  ty('array', 'Fixed-size array<T, N>.'),
  ty('bitset', 'bitset<N>: count(), set(), test(i), shifts.'),
  ty('long long', '64-bit signed integer, up to about 9.2·10¹⁸.'),
  ty('unsigned long long', '64-bit unsigned integer.'),
  ty('size_t', 'Unsigned size type. Careful: v.size() - 1 underflows when empty.'),
  ty('int64_t', '64-bit signed integer.'),
  ty('greater', 'greater<T>() comparator: sorts descending / makes a min-heap.'),
  ty('less', 'less<T>() comparator.'),
  ty('function', 'std::function<R(Args...)>: handy for recursive lambdas.'),
  ty('numeric_limits', 'numeric_limits<T>::max() / min() / lowest().'),
];

const CPP_FUNCS = [
  fn('sort', '(first, last[, comp])', 'O(n log n). sort(v.begin(), v.end(), greater<>()) for descending.', 2),
  fn('stable_sort', '(first, last[, comp])', 'O(n log n), keeps equal elements in order.'),
  fn('reverse', '(first, last)', 'Reverses a range in place.'),
  fn('lower_bound', '(first, last, value)', 'First element ≥ value in a sorted range. O(log n).', 2),
  fn('upper_bound', '(first, last, value)', 'First element > value in a sorted range. O(log n).', 2),
  fn('binary_search', '(first, last, value)', 'true if value is in the sorted range.'),
  fn('equal_range', '(first, last, value)', 'pair(lower_bound, upper_bound).'),
  fn('max_element', '(first, last)', 'Iterator to the largest element. O(n).'),
  fn('min_element', '(first, last)', 'Iterator to the smallest element. O(n).'),
  fn('accumulate', '(first, last, init)', 'Sum of a range. Use 0LL as init for 64-bit sums!', 1),
  fn('partial_sum', '(first, last, out)', 'Prefix sums into out.'),
  fn('iota', '(first, last, start)', 'Fills start, start+1, ... (e.g. DSU parent array).'),
  fn('fill', '(first, last, value)', 'Assigns value to every element.'),
  fn('memset', '(ptr, byte, size)', 'Byte-wise fill: only safe for 0 and -1.'),
  fn('swap', '(a, b)', 'Swaps two values.'),
  fn('min', '(a, b) / ({...})', 'Both arguments must have the same type: min(x, 0LL).'),
  fn('max', '(a, b) / ({...})', 'Both arguments must have the same type: max(x, 0LL).'),
  fn('abs', '(x)', 'Absolute value. For long long use llabs or abs with a long long argument.'),
  fn('gcd', '(a, b)', 'C++17 <numeric>. Also __gcd(a, b).'),
  fn('lcm', '(a, b)', 'C++17 <numeric>. May overflow: divide first.'),
  fn('__gcd', '(a, b)', 'GCC/Clang builtin gcd.'),
  fn('unique', '(first, last)', 'Removes consecutive duplicates; pair with erase: v.erase(unique(...), v.end()).'),
  fn('next_permutation', '(first, last)', 'Next lexicographic permutation; false after the last one.'),
  fn('prev_permutation', '(first, last)', 'Previous lexicographic permutation.'),
  fn('count', '(first, last, value)', 'Number of elements equal to value. O(n).'),
  fn('count_if', '(first, last, pred)', 'Number of elements satisfying pred.'),
  fn('find', '(first, last, value)', 'First iterator equal to value, or last. O(n).'),
  fn('find_if', '(first, last, pred)', 'First iterator satisfying pred.'),
  fn('distance', '(first, last)', 'Number of steps between iterators.'),
  fn('nth_element', '(first, nth, last)', 'Partial sort: the nth element lands in place. O(n) average.'),
  fn('make_pair', '(a, b)', 'Builds a pair.'),
  fn('to_string', '(x)', 'Number to string.'),
  fn('stoi', '(s)', 'String to int.'),
  fn('stoll', '(s)', 'String to long long.'),
  fn('getline', '(cin, s)', 'Reads a whole line (call cin.ignore() after cin >> x first).'),
  fn('printf', '(fmt, ...)', 'Use %lld for long long.'),
  fn('scanf', '(fmt, ...)', 'Use %lld for long long.'),
  fn('__builtin_popcount', '(x)', 'Number of set bits of an unsigned int. __builtin_popcountll for 64-bit.'),
  fn('__builtin_popcountll', '(x)', 'Number of set bits of a 64-bit value.'),
  fn('__builtin_clz', '(x)', 'Leading zero bits (x must be non-zero).'),
  fn('__builtin_ctz', '(x)', 'Trailing zero bits (x must be non-zero).'),
  fn('__lg', '(x)', 'floor(log2(x)) for x > 0.'),
  fn('sqrt', '(x)', 'Floating point: for exact integer roots adjust the result by ±1.'),
  fn('pow', '(x, y)', 'Floating point: avoid for integer powers (precision).'),
  fn('ceil', '(x)', 'Floating point ceiling. For integers: (a + b - 1) / b.'),
  fn('floor', '(x)', 'Floating point floor.'),
  fn('log2', '(x)', 'Base-2 logarithm.'),
  fn('tie', '(a, b, ...)', 'tie(a, b) = pair; also for lexicographic comparisons.'),
  fn('get', '<i>(tuple)', 'Element i of a tuple.'),
  cst('INT_MAX', '2147483647'), cst('INT_MIN', '-2147483648'),
  cst('LLONG_MAX', '9223372036854775807'), cst('LLONG_MIN', '-9223372036854775808'),
  cst('cin'), cst('cout'), cst('cerr'), cst('endl', 'Flushes: prefer "\\n" in hot loops.'),
  cst('string::npos', 'Returned by find when nothing matches.'),
];

const CPP_MEMBERS = [
  ['push_back', '(x)', 'Append. Amortised O(1).'], ['emplace_back', '(args...)', 'Construct in place at the end.'],
  ['pop_back', '()', 'Remove the last element.'], ['size', '()', 'Number of elements (unsigned!).'],
  ['empty', '()', 'true when size() == 0.'], ['clear', '()', 'Remove everything.'],
  ['begin', '()', 'Iterator to the first element.'], ['end', '()', 'Past-the-end iterator.'],
  ['rbegin', '()', 'Reverse iterator.'], ['rend', '()', 'Reverse past-the-end.'],
  ['front', '()', 'First element.'], ['back', '()', 'Last element.'],
  ['insert', '(...)', 'Insert; O(log n) in set/map, O(n) in vector.'], ['erase', '(...)', 'Erase by iterator, key or range.'],
  ['find', '(key)', 'Iterator to key, or end(). O(log n) / O(1) avg.'], ['count', '(key)', '0 or 1 for set/map.'],
  ['lower_bound', '(key)', 'Member version: O(log n) on set/map (std::lower_bound on a set is O(n)!).'],
  ['upper_bound', '(key)', 'Member version: O(log n) on set/map.'],
  ['push', '(x)', 'queue / stack / priority_queue.'], ['pop', '()', 'Remove front / top.'], ['top', '()', 'stack / priority_queue top.'],
  ['emplace', '(args...)', 'Construct in place.'], ['push_front', '(x)', 'deque: add at the front.'], ['pop_front', '()', 'deque: remove the front.'],
  ['resize', '(n[, value])', 'Change size.'], ['reserve', '(n)', 'Pre-allocate capacity.'], ['assign', '(n, value)', 'Replace contents.'],
  ['substr', '(pos, len)', 'Copy of a substring. O(len).'], ['length', '()', 'String length.'], ['c_str', '()', 'const char* view.'],
  ['append', '(s)', 'Append to a string.'], ['first', '', 'pair: first member.'], ['second', '', 'pair: second member.'],
  ['at', '(i)', 'Bounds-checked access.'], ['data', '()', 'Pointer to the storage.'], ['swap', '(other)', 'O(1) swap of contents.'],
  ['test', '(i)', 'bitset: is bit i set.'], ['set', '(i)', 'bitset: set bit i.'], ['reset', '(i)', 'bitset: clear bit i.'], ['flip', '(i)', 'bitset: flip bit i.'],
  ['tie', '(nullptr)', 'cin.tie(nullptr) unties cin from cout.'], ['sync_with_stdio', '(false)', 'ios::sync_with_stdio(false) for fast I/O.'],
].map(([label, detail, info]) => ({ label, detail, info, type: 'method' }));

const CPP_SNIPPETS = [
  snip('for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}', { label: 'for', detail: 'index loop', type: 'keyword', boost: 3 }),
  snip('for (int ${i} = ${n} - 1; ${i} >= 0; ${i}--) {\n\t${}\n}', { label: 'forr', detail: 'reverse loop', type: 'keyword' }),
  snip('for (auto& ${x} : ${v}) {\n\t${}\n}', { label: 'fore', detail: 'range-for', type: 'keyword', boost: 2 }),
  snip('while (${cond}) {\n\t${}\n}', { label: 'while', detail: 'loop', type: 'keyword' }),
  snip('if (${cond}) {\n\t${}\n}', { label: 'if', detail: 'block', type: 'keyword' }),
  snip('${v}.begin(), ${v}.end()', { label: 'all', detail: 'v.begin(), v.end()', type: 'text', boost: 1 }),
  snip('sort(${v}.begin(), ${v}.end());', { label: 'sortall', detail: 'sort whole container', type: 'text' }),
  snip('ios::sync_with_stdio(false);\ncin.tie(nullptr);', { label: 'fastio', detail: 'fast cin/cout', type: 'text', boost: 2 }),
  snip('#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\tios::sync_with_stdio(false);\n\tcin.tie(nullptr);\n\t${}\n\treturn 0;\n}', { label: 'main', detail: 'full program skeleton', type: 'text' }),
  snip('vector<vector<int>> ${g}(${n});', { label: 'graph', detail: 'adjacency list', type: 'text' }),
  snip('priority_queue<${int}, vector<${int}>, greater<${int}>> ${pq};', { label: 'minheap', detail: 'min-heap', type: 'text' }),
  snip('[&](${auto a}, ${auto b}) {\n\treturn ${a < b};\n}', { label: 'lambda', detail: 'comparator lambda', type: 'text' }),
  snip('function<${void}(${int})> ${dfs} = [&](${int u}) {\n\t${}\n};', { label: 'recfn', detail: 'recursive std::function', type: 'text' }),
  snip('struct DSU {\n\tvector<int> p, sz;\n\tDSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }\n\tint find(int x) { while (p[x] != x) x = p[x] = p[p[x]]; return x; }\n\tbool unite(int a, int b) {\n\t\ta = find(a); b = find(b);\n\t\tif (a == b) return false;\n\t\tif (sz[a] < sz[b]) swap(a, b);\n\t\tp[b] = a; sz[a] += sz[b];\n\t\treturn true;\n\t}\n};', { label: 'dsu', detail: 'union-find struct', type: 'text' }),
  snip('long long ${lo} = ${0}, ${hi} = ${n};\nwhile (${lo} < ${hi}) {\n\tlong long mid = ${lo} + (${hi} - ${lo}) / 2;\n\tif (${ok(mid)}) ${hi} = mid;\n\telse ${lo} = mid + 1;\n}', { label: 'bsearch', detail: 'binary search on the answer', type: 'text' }),
  snip('queue<int> q;\nvector<int> dist(${n}, -1);\ndist[${src}] = 0; q.push(${src});\nwhile (!q.empty()) {\n\tint u = q.front(); q.pop();\n\tfor (int w : ${g}[u]) if (dist[w] < 0) { dist[w] = dist[u] + 1; q.push(w); }\n}', { label: 'bfs', detail: 'breadth-first search', type: 'text' }),
  snip('const long long MOD = 1000000007LL;', { label: 'mod', detail: '1e9+7', type: 'text' }),
];

const CPP_STATIC = [...CPP_SNIPPETS, ...CPP_FUNCS, ...CPP_TYPES, ...CPP_KEYWORDS];
const CPP_LABELS = new Set(CPP_STATIC.map((o) => o.label));
const CPP_SKIP = ['String', 'Comment', 'CharLiteral', 'RawString', 'SystemLibString', 'StringLiteral'];

function bufferWords(context, known, minLen = 3) {
  const word = context.matchBefore(/[A-Za-z_]\w*/);
  if (!word && !context.explicit) return [];
  const cur = word ? word.text : '';
  const text = context.state.doc.sliceString(0, Math.min(context.state.doc.length, 60000));
  const seen = new Set();
  const out = [];
  for (const m of text.matchAll(/[A-Za-z_]\w*/g)) {
    const w = m[0];
    if (w.length < minLen || w === cur || known.has(w) || seen.has(w)) continue;
    seen.add(w);
    out.push({ label: w, type: 'variable', boost: -1 });
    if (out.length > 400) break;
  }
  return out;
}

function cppSource(context) {
  const member = context.matchBefore(/(?:\.|->|::)\w*$/);
  if (member) {
    const skip = member.text.startsWith('->') || member.text.startsWith('::') ? 2 : 1;
    if (member.text.startsWith('::')) return { from: member.from + skip, options: [cst('max'), cst('min'), cst('npos'), cst('iterator'), cst('sync_with_stdio')], validFor: /^\w*$/ };
    return { from: member.from + skip, options: CPP_MEMBERS, validFor: /^\w*$/ };
  }
  const word = context.matchBefore(/[A-Za-z_]\w*/);
  if (!word && !context.explicit) return null;
  if (word && word.text.length < 1) return null;
  return { from: word ? word.from : context.pos, options: [...CPP_STATIC, ...bufferWords(context, CPP_LABELS)], validFor: /^\w*$/ };
}

export const cppCompletionSource = ifNotIn(CPP_SKIP, cppSource);

// ---------- Python ----------
const PY_MODULES = {
  heapq: [['heappush', '(heap, x)', 'Push onto a min-heap. O(log n).'], ['heappop', '(heap)', 'Pop the smallest. O(log n).'], ['heapify', '(list)', 'Turn a list into a heap in O(n).'], ['heappushpop', '(heap, x)', 'Push then pop, faster than both.'], ['heapreplace', '(heap, x)', 'Pop then push.'], ['nlargest', '(k, iterable)', 'k largest.'], ['nsmallest', '(k, iterable)', 'k smallest.']],
  bisect: [['bisect_left', '(a, x)', 'First index with a[i] >= x.'], ['bisect_right', '(a, x)', 'First index with a[i] > x.'], ['insort', '(a, x)', 'Insert keeping order (O(n) shift).'], ['bisect', '(a, x)', 'Same as bisect_right.']],
  math: [['gcd', '(a, b)', ''], ['lcm', '(a, b)', ''], ['isqrt', '(n)', 'Exact integer square root.'], ['comb', '(n, k)', 'n choose k.'], ['perm', '(n, k)', ''], ['factorial', '(n)', ''], ['inf', '', 'float infinity'], ['log2', '(x)', ''], ['ceil', '(x)', ''], ['floor', '(x)', ''], ['sqrt', '(x)', ''], ['pi', '', ''], ['prod', '(iterable)', '']],
  itertools: [['accumulate', '(iterable[, func, initial])', 'Running totals.'], ['permutations', '(iterable, r)', ''], ['combinations', '(iterable, r)', ''], ['combinations_with_replacement', '(iterable, r)', ''], ['product', '(*iterables, repeat=1)', ''], ['groupby', '(iterable, key)', 'Groups consecutive equal keys.'], ['chain', '(*iterables)', ''], ['pairwise', '(iterable)', '(a, b), (b, c), ...'], ['count', '(start)', ''], ['islice', '(iterable, stop)', ''], ['zip_longest', '(*iterables)', '']],
  collections: [['Counter', '(iterable)', 'Multiset / frequency map.'], ['defaultdict', '(factory)', 'dict with a default.'], ['deque', '(iterable)', 'O(1) appends and pops at both ends.'], ['OrderedDict', '()', ''], ['namedtuple', '(name, fields)', '']],
  functools: [['lru_cache', '(maxsize=None)', 'Memoise a function.'], ['cache', '', 'Unbounded memoisation decorator.'], ['reduce', '(func, iterable[, initial])', ''], ['cmp_to_key', '(cmp)', 'Use an old-style comparator with sort.'], ['partial', '(func, *args)', '']],
  sys: [['stdin', '', 'sys.stdin.readline / .read()'], ['stdout', '', 'sys.stdout.write'], ['setrecursionlimit', '(n)', 'Default limit is 1000.'], ['maxsize', '', '']],
  string: [['ascii_lowercase', '', 'abcdefghijklmnopqrstuvwxyz'], ['ascii_uppercase', '', ''], ['digits', '', '0123456789']],
  re: [['findall', '(pattern, s)', ''], ['match', '(pattern, s)', ''], ['search', '(pattern, s)', ''], ['sub', '(pattern, repl, s)', ''], ['split', '(pattern, s)', '']],
};

const PY_METHODS = [
  ['append', '(x)', 'list'], ['pop', '([i])', 'list / dict / set'], ['extend', '(iterable)', 'list'], ['insert', '(i, x)', 'list: O(n)'],
  ['sort', '(key=None, reverse=False)', 'list: in place'], ['reverse', '()', 'list'], ['index', '(x)', 'list / str: O(n)'], ['count', '(x)', 'list / str'],
  ['copy', '()', ''], ['clear', '()', ''], ['remove', '(x)', 'list: O(n) / set'], ['add', '(x)', 'set'], ['discard', '(x)', 'set'],
  ['get', '(key, default)', 'dict'], ['items', '()', 'dict'], ['keys', '()', 'dict'], ['values', '()', 'dict'], ['setdefault', '(key, default)', 'dict'], ['update', '(other)', 'dict / set'],
  ['most_common', '(k)', 'Counter'], ['appendleft', '(x)', 'deque'], ['popleft', '()', 'deque: O(1)'], ['rotate', '(k)', 'deque'],
  ['split', '(sep=None)', 'str'], ['strip', '()', 'str'], ['join', '(iterable)', 'str'], ['startswith', '(prefix)', 'str'], ['endswith', '(suffix)', 'str'],
  ['find', '(sub)', 'str: -1 when missing'], ['replace', '(old, new)', 'str'], ['lower', '()', 'str'], ['upper', '()', 'str'], ['isdigit', '()', 'str'], ['isalpha', '()', 'str'],
  ['readline', '()', 'sys.stdin'], ['read', '()', 'sys.stdin'], ['write', '(s)', 'sys.stdout'], ['bit_length', '()', 'int'], ['bit_count', '()', 'int (3.10+)'],
].map(([label, detail, info]) => ({ label, detail, info, type: 'method' }));

const PY_SNIPPETS = [
  snip('for ${i} in range(${n}):\n\t${}', { label: 'for', detail: 'range loop', type: 'keyword', boost: 3 }),
  snip('for ${i}, ${x} in enumerate(${a}):\n\t${}', { label: 'fore', detail: 'enumerate loop', type: 'keyword' }),
  snip('def ${name}(${args}):\n\t${}', { label: 'def', detail: 'function', type: 'keyword', boost: 1 }),
  snip('input = sys.stdin.readline', { label: 'fastinput', detail: 'faster input()', type: 'text' }),
  snip('list(map(int, input().split()))', { label: 'readints', detail: 'ints from one line', type: 'text', boost: 2 }),
  snip('data = sys.stdin.buffer.read().split()', { label: 'readall', detail: 'all tokens at once', type: 'text', boost: 1 }),
  snip('sys.setrecursionlimit(1 << 20)', { label: 'setrec', detail: 'raise recursion limit', type: 'text' }),
  snip('@lru_cache(maxsize=None)\ndef ${dp}(${i}):\n\t${}', { label: 'memo', detail: 'memoised recursion', type: 'text' }),
  snip('heap = []\nheapq.heappush(heap, ${x})\n${v} = heapq.heappop(heap)', { label: 'heap', detail: 'min-heap usage', type: 'text' }),
  snip('q = deque([${src}])\ndist = {${src}: 0}\nwhile q:\n\tu = q.popleft()\n\tfor w in ${g}[u]:\n\t\tif w not in dist:\n\t\t\tdist[w] = dist[u] + 1\n\t\t\tq.append(w)', { label: 'bfs', detail: 'breadth-first search', type: 'text' }),
  snip('parent = list(range(${n}))\n\ndef find(x):\n\twhile parent[x] != x:\n\t\tparent[x] = parent[parent[x]]\n\t\tx = parent[x]\n\treturn x', { label: 'dsu', detail: 'union-find', type: 'text' }),
  snip('lo, hi = ${0}, ${n}\nwhile lo < hi:\n\tmid = (lo + hi) // 2\n\tif ${ok(mid)}:\n\t\thi = mid\n\telse:\n\t\tlo = mid + 1', { label: 'bsearch', detail: 'binary search on the answer', type: 'text' }),
  snip('MOD = 10**9 + 7', { label: 'mod', detail: '1e9+7', type: 'text' }),
];

const PY_STATIC = [...PY_SNIPPETS, ...Object.keys(PY_MODULES).map((m) => ({ label: m, type: 'namespace', detail: 'module' }))];

function pySource(context) {
  const mod = context.matchBefore(/\b([A-Za-z_]\w*)\.(\w*)$/);
  if (mod) {
    const name = mod.text.split('.')[0];
    const from = mod.from + name.length + 1;
    const members = PY_MODULES[name];
    if (members) return { from, options: members.map(([label, detail, info]) => ({ label, detail, info, type: detail.startsWith('(') ? 'function' : 'constant' })), validFor: /^\w*$/ };
    return { from, options: PY_METHODS, validFor: /^\w*$/ };
  }
  // Local names come from the Python language package's own scope-aware source.
  const word = context.matchBefore(/[A-Za-z_]\w*/);
  if (!word && !context.explicit) return null;
  return { from: word ? word.from : context.pos, options: PY_STATIC, validFor: /^\w*$/ };
}

export const pyCompletionSource = ifNotIn(['String', 'Comment', 'FormatString'], pySource);
