// Builds the full C++ translation unit for a submission: prelude + user code + judge harness.
// The same source compiles natively with g++ (build tools) and in the browser with clang 8 (wasm32).
// The harness reads the test arguments as JSON from stdin, times only the call, and writes
// {"ns": <nanoseconds>, "result": <json>} to file descriptor 3 so user prints never mix with results.
import { cppType, usesType } from './types.js';
import { fastioPlan, fastioPrelude } from './fastio-cpp.js';
import { rewriteLong } from './lp64.js';

const LIST_NODE = 'struct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n    ListNode(int x, ListNode *next) : val(x), next(next) {}\n};';
const TREE_NODE = 'struct TreeNode {\n    int val;\n    TreeNode *left;\n    TreeNode *right;\n    TreeNode() : val(0), left(nullptr), right(nullptr) {}\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}\n};';

export const CPP_NODE_DEFS = { listnode: LIST_NODE, treenode: TREE_NODE };

// JSON reader/writer support, emitted after the user's code. Declarations come first so every
// overload is visible inside the templates (std types do not pull namespace arena into ADL).
function support({ list, tree }) {
  return String.raw`
#include <unistd.h>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <map>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
#include <deque>
namespace arena {
struct Reader {
    const char *p, *e, *b;
    [[noreturn]] void fail(const char *what) {
        std::fprintf(stderr, "[judge] could not read the test input (%s) near byte %d\n", what, (int)(p - b));
        std::exit(86);
    }
    void ws() { while (p < e && (*p == ' ' || *p == '\n' || *p == '\r' || *p == '\t')) ++p; }
    bool peek(char c) { ws(); return p < e && *p == c; }
    void expect(char c) { ws(); if (p >= e || *p != c) fail("unexpected character"); ++p; }
    bool null() { ws(); if (e - p >= 4 && std::strncmp(p, "null", 4) == 0) { p += 4; return true; } return false; }
    long long integer() {
        ws();
        bool neg = false;
        if (p < e && *p == '-') { neg = true; ++p; }
        if (p >= e || *p < '0' || *p > '9') fail("expected an integer");
        unsigned long long v = 0;
        while (p < e && *p >= '0' && *p <= '9') v = v * 10 + (unsigned)(*p++ - '0');
        if (p < e && (*p == '.' || *p == 'e' || *p == 'E')) fail("expected an integer, found a decimal");
        return neg ? (long long)(0ULL - v) : (long long)v;
    }
    double number() {
        ws();
        char *end = nullptr;
        double v = std::strtod(p, &end);
        if (end == p) fail("expected a number");
        p = end;
        return v;
    }
    bool boolean() {
        ws();
        if (e - p >= 4 && !std::strncmp(p, "true", 4)) { p += 4; return true; }
        if (e - p >= 5 && !std::strncmp(p, "false", 5)) { p += 5; return false; }
        fail("expected true or false");
    }
    unsigned hex4() {
        unsigned v = 0;
        for (int k = 0; k < 4; k++) {
            if (p >= e) fail("bad \\u escape");
            char c = *p++;
            v = v * 16 + (c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : c >= 'A' && c <= 'F' ? c - 'A' + 10 : (fail("bad \\u escape"), 0));
        }
        return v;
    }
    static void utf8(std::string &s, unsigned cp) {
        if (cp < 0x80) s += (char)cp;
        else if (cp < 0x800) { s += (char)(0xC0 | (cp >> 6)); s += (char)(0x80 | (cp & 0x3F)); }
        else if (cp < 0x10000) { s += (char)(0xE0 | (cp >> 12)); s += (char)(0x80 | ((cp >> 6) & 0x3F)); s += (char)(0x80 | (cp & 0x3F)); }
        else { s += (char)(0xF0 | (cp >> 18)); s += (char)(0x80 | ((cp >> 12) & 0x3F)); s += (char)(0x80 | ((cp >> 6) & 0x3F)); s += (char)(0x80 | (cp & 0x3F)); }
    }
    std::string str() {
        expect('"');
        std::string s;
        while (p < e && *p != '"') {
            char c = *p++;
            if (c != '\\') { s += c; continue; }
            if (p >= e) fail("bad escape");
            char k = *p++;
            switch (k) {
                case 'n': s += '\n'; break;
                case 't': s += '\t'; break;
                case 'r': s += '\r'; break;
                case 'b': s += '\b'; break;
                case 'f': s += '\f'; break;
                case '/': s += '/'; break;
                case '\\': s += '\\'; break;
                case '"': s += '"'; break;
                case 'u': {
                    unsigned cp = hex4();
                    if (cp >= 0xD800 && cp <= 0xDBFF && e - p >= 6 && p[0] == '\\' && p[1] == 'u') {
                        p += 2;
                        unsigned lo = hex4();
                        cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00);
                    }
                    utf8(s, cp);
                    break;
                }
                default: fail("bad escape");
            }
        }
        if (p >= e) fail("unterminated string");
        ++p;
        return s;
    }
};

inline void rd(Reader &r, int &v) { v = (int)r.integer(); }
inline void rd(Reader &r, long &v) { v = (long)r.integer(); }
inline void rd(Reader &r, long long &v) { v = r.integer(); }
inline void rd(Reader &r, double &v) { v = r.number(); }
inline void rd(Reader &r, bool &v) { v = r.boolean(); }
inline void rd(Reader &r, char &v) { std::string s = r.str(); v = s.empty() ? '\0' : s[0]; }
inline void rd(Reader &r, std::string &v) { v = r.str(); }
template <class T> void rd(Reader &r, std::vector<T> &v);
template <class A, class B> void rd(Reader &r, std::pair<A, B> &v);
template <class K, class V> void rd(Reader &r, std::map<K, V> &m);
template <class K, class V> void rd(Reader &r, std::unordered_map<K, V> &m);
${list ? 'void rd(Reader &r, ListNode *&h);' : ''}
${tree ? 'void rd(Reader &r, TreeNode *&t);' : ''}

inline void wr(std::string &o, int v) { o += std::to_string(v); }
inline void wr(std::string &o, long v) { o += std::to_string(v); }
inline void wr(std::string &o, long long v) { o += std::to_string(v); }
inline void wr(std::string &o, unsigned v) { o += std::to_string(v); }
inline void wr(std::string &o, unsigned long v) { o += std::to_string(v); }
inline void wr(std::string &o, unsigned long long v) { o += std::to_string(v); }
inline void wr(std::string &o, short v) { o += std::to_string(v); }
inline void wr(std::string &o, double v) {
    if (std::isnan(v)) { o += "\"NaN\""; return; }
    if (std::isinf(v)) { o += v > 0 ? "\"Infinity\"" : "\"-Infinity\""; return; }
    char b[40];
    std::snprintf(b, sizeof b, "%.17g", v);
    o += b;
}
inline void wr(std::string &o, float v) { wr(o, (double)v); }
inline void wr(std::string &o, long double v) { wr(o, (double)v); }
inline void wr(std::string &o, bool v) { o += v ? "true" : "false"; }
inline void wr(std::string &o, const std::string &s) {
    o += '"';
    for (unsigned char c : s) {
        switch (c) {
            case '"': o += "\\\""; break;
            case '\\': o += "\\\\"; break;
            case '\n': o += "\\n"; break;
            case '\r': o += "\\r"; break;
            case '\t': o += "\\t"; break;
            default:
                if (c < 0x20) { char b[8]; std::snprintf(b, sizeof b, "\\u%04x", c); o += b; }
                else o += (char)c;
        }
    }
    o += '"';
}
inline void wr(std::string &o, char c) { wr(o, std::string(1, c)); }
inline void wr(std::string &o, const char *s) { wr(o, std::string(s ? s : "")); }
template <class T> void wr(std::string &o, const std::vector<T> &v);
template <class T> void wr(std::string &o, const std::deque<T> &v);
template <class A, class B> void wr(std::string &o, const std::pair<A, B> &v);
template <class K, class V> void wr(std::string &o, const std::map<K, V> &m);
template <class K, class V> void wr(std::string &o, const std::unordered_map<K, V> &m);
${list ? 'void wr(std::string &o, ListNode *h);' : ''}
${tree ? 'void wr(std::string &o, TreeNode *t);' : ''}

template <class T> void rd(Reader &r, std::vector<T> &v) {
    r.expect('[');
    v.clear();
    if (r.peek(']')) { ++r.p; return; }
    for (;;) {
        T x{};
        rd(r, x);
        v.push_back(std::move(x));
        if (r.peek(',')) { ++r.p; continue; }
        r.expect(']');
        return;
    }
}
template <class A, class B> void rd(Reader &r, std::pair<A, B> &v) { r.expect('['); rd(r, v.first); r.expect(','); rd(r, v.second); r.expect(']'); }
template <class K, class V> void rd(Reader &r, std::map<K, V> &m) {
    std::vector<std::pair<K, V>> items;
    rd(r, items);
    m.clear();
    for (auto &kv : items) m[kv.first] = kv.second;
}
template <class K, class V> void rd(Reader &r, std::unordered_map<K, V> &m) {
    std::vector<std::pair<K, V>> items;
    rd(r, items);
    m.clear();
    for (auto &kv : items) m[kv.first] = kv.second;
}
template <class T> void wr(std::string &o, const std::vector<T> &v) {
    o += '[';
    for (size_t i = 0; i < v.size(); i++) {
        if (i) o += ',';
        const T &x = v[i];
        wr(o, x);
    }
    o += ']';
}
template <class T> void wr(std::string &o, const std::deque<T> &v) { wr(o, std::vector<T>(v.begin(), v.end())); }
template <class A, class B> void wr(std::string &o, const std::pair<A, B> &v) { o += '['; wr(o, v.first); o += ','; wr(o, v.second); o += ']'; }
template <class K, class V> void wr(std::string &o, const std::map<K, V> &m) {
    o += '[';
    bool first = true;
    for (auto &kv : m) { if (!first) o += ','; first = false; wr(o, kv); }
    o += ']';
}
template <class K, class V> void wr(std::string &o, const std::unordered_map<K, V> &m) {
    o += '[';
    bool first = true;
    for (auto &kv : m) { if (!first) o += ','; first = false; wr(o, kv); }
    o += ']';
}
${list ? String.raw`void rd(Reader &r, ListNode *&h) {
    std::vector<int> v;
    rd(r, v);
    ListNode dummy;
    ListNode *t = &dummy;
    for (int x : v) { t->next = new ListNode(x); t = t->next; }
    h = dummy.next;
}
void wr(std::string &o, ListNode *h) {
    o += '[';
    long long n = 0;
    for (ListNode *p = h; p; p = p->next) {
        if (n) o += ',';
        if (++n > 2000000) { o += "\"<list longer than 2e6 nodes: cycle?>\""; break; }
        wr(o, p->val);
    }
    o += ']';
}` : ''}
${tree ? String.raw`void rd(Reader &r, TreeNode *&root) {
    r.expect('[');
    std::vector<TreeNode *> nodes;
    if (!r.peek(']')) {
        for (;;) {
            if (r.null()) nodes.push_back(nullptr);
            else { int x; rd(r, x); nodes.push_back(new TreeNode(x)); }
            if (r.peek(',')) { ++r.p; continue; }
            break;
        }
    }
    r.expect(']');
    root = nodes.empty() ? nullptr : nodes[0];
    size_t child = 1;
    for (size_t i = 0; i < nodes.size() && child < nodes.size(); i++) {
        if (!nodes[i]) continue;
        if (child < nodes.size()) nodes[i]->left = nodes[child++];
        if (child < nodes.size()) nodes[i]->right = nodes[child++];
    }
}
void wr(std::string &o, TreeNode *root) {
    std::vector<TreeNode *> all;
    if (root) {
        std::deque<TreeNode *> q;
        q.push_back(root);
        all.push_back(root);
        while (!q.empty() && all.size() < 4000000) {
            TreeNode *t = q.front();
            q.pop_front();
            all.push_back(t->left);
            all.push_back(t->right);
            if (t->left) q.push_back(t->left);
            if (t->right) q.push_back(t->right);
        }
    }
    while (!all.empty() && !all.back()) all.pop_back();
    o += '[';
    for (size_t i = 0; i < all.size(); i++) {
        if (i) o += ',';
        if (all[i]) wr(o, all[i]->val); else o += "null";
    }
    o += ']';
}` : ''}

inline void emit(const std::string &s) {
    const char *p = s.data();
    size_t left = s.size();
    while (left > 0) {
        ssize_t k = ::write(3, p, left);
        if (k <= 0) break;
        p += k;
        left -= (size_t)k;
    }
}
inline std::string slurp() {
    std::string in;
    char buf[65536];
    for (;;) {
        ssize_t k = ::read(0, buf, sizeof buf);
        if (k <= 0) break;
        in.append(buf, (size_t)k);
    }
    return in;
}
inline long long since(std::chrono::steady_clock::time_point t0) {
    return (long long)std::chrono::duration_cast<std::chrono::nanoseconds>(std::chrono::steady_clock::now() - t0).count();
}
}  // namespace arena
`;
}

const cppVar = (i) => `arena_arg${i}`;

function readArgs(params, indent, readerName = 'arena_in') {
  const lines = [];
  params.forEach((p, i) => {
    if (i) lines.push(`${indent}${readerName}.expect(',');`);
    lines.push(`${indent}${cppType(p.t)} ${cppVar(i)}{};`);
    lines.push(`${indent}arena::rd(${readerName}, ${cppVar(i)});`);
  });
  return lines.join('\n');
}

function mainFunction(sig) {
  const call = sig.style === 'class' ? `arena_sol.${sig.name}` : sig.name;
  const args = sig.params.map((_, i) => cppVar(i)).join(', ');
  const isVoid = sig.ret.k === 'void';
  const out = isVoid ? cppVar(sig.outputParam ?? 0) : 'arena_res';
  return `
int main() {
    std::string arena_text = arena::slurp();
    arena::Reader arena_in{arena_text.data(), arena_text.data() + arena_text.size(), arena_text.data()};
    arena_in.expect('[');
${readArgs(sig.params, '    ')}
    arena_in.expect(']');
${sig.style === 'class' ? '    Solution arena_sol;\n' : ''}    auto arena_t0 = std::chrono::steady_clock::now();
    ${isVoid ? '' : 'auto arena_res = '}${call}(${args});
    long long arena_ns = arena::since(arena_t0);
    std::cout.flush();
    std::fflush(stdout);
    std::string arena_out = "{\\"ns\\":" + std::to_string(arena_ns) + ",\\"result\\":";
    arena::wr(arena_out, ${out});
    arena_out += "}\\n";
    arena::emit(arena_out);
    return 0;
}
`;
}

function mainDesign(sig) {
  const cls = sig.className;
  const branches = Object.entries(sig.methods).map(([name, m]) => {
    const isVoid = m.ret.k === 'void';
    const args = m.params.map((_, i) => cppVar(i)).join(', ');
    return `        } else if (arena_op == "${name}") {
${m.params.length ? readArgs(m.params, '            ') : ''}
            arena_in.expect(']');
            auto arena_t0 = std::chrono::steady_clock::now();
            ${isVoid ? '' : 'auto arena_v = '}arena_obj->${name}(${args});
            arena_ns += arena::since(arena_t0);
            ${isVoid ? 'arena_res += "null";' : 'arena::wr(arena_res, arena_v);'}`;
  }).join('\n');
  const ctorArgs = sig.ctor.params.map((_, i) => cppVar(i)).join(', ');
  return `
int main() {
    std::string arena_text = arena::slurp();
    arena::Reader arena_in{arena_text.data(), arena_text.data() + arena_text.size(), arena_text.data()};
    arena_in.expect('[');
    std::vector<std::string> arena_ops;
    arena::rd(arena_in, arena_ops);
    arena_in.expect(',');
    arena_in.expect('[');
    std::string arena_res = "[";
    long long arena_ns = 0;
    ${cls} *arena_obj = nullptr;
    for (size_t arena_i = 0; arena_i < arena_ops.size(); arena_i++) {
        if (arena_i) { arena_in.expect(','); arena_res += ','; }
        const std::string arena_op = arena_ops[arena_i];
        arena_in.expect('[');
        if (arena_i == 0) {
${sig.ctor.params.length ? readArgs(sig.ctor.params, '            ') : ''}
            arena_in.expect(']');
            auto arena_t0 = std::chrono::steady_clock::now();
            arena_obj = new ${cls}(${ctorArgs});
            arena_ns += arena::since(arena_t0);
            arena_res += "null";
${branches}
        } else {
            arena_in.fail("unknown operation");
        }
    }
    arena_in.expect(']');
    arena_in.expect(']');
    arena_res += "]";
    std::cout.flush();
    std::fflush(stdout);
    arena::emit("{\\"ns\\":" + std::to_string(arena_ns) + ",\\"result\\":" + arena_res + "}\\n");
    return 0;
}
`;
}

/**
 * @param {object} o
 * @param {'function'|'design'|'stdio'} o.mode
 * @param {object} o.sig   parsed signature (types.parseSignature / parseDesign)
 * @param {string} o.code  user source
 * @param {boolean} o.lp64 rewrite `long` for wasm32 builds
 * @returns {{source: string, longRewritten: boolean}}
 */
export function buildCppProgram({ mode, sig, code, lp64 = false, fastio = false }) {
  let user = code;
  let longRewritten = false;
  if (lp64) {
    const r = rewriteLong(code);
    user = r.code;
    longRewritten = r.changed;
  }
  if (mode === 'stdio') {
    const prelude = fastio ? fastioPrelude(fastioPlan(user)) : '';
    return { source: prelude ? `${prelude}\n#line 1 "solution.cpp"\n${user}` : user, longRewritten, fastio: !!prelude };
  }

  const types = mode === 'design'
    ? [...sig.ctor.params, ...Object.values(sig.methods).flatMap((m) => [...m.params, { t: m.ret }])].map((p) => p.t)
    : [...sig.params.map((p) => p.t), sig.ret];
  const list = types.some((t) => usesType(t, 'listnode'));
  const tree = types.some((t) => usesType(t, 'treenode'));
  const prelude = ['#include <bits/stdc++.h>', 'using namespace std;', list ? LIST_NODE : '', tree ? TREE_NODE : ''].filter(Boolean).join('\n');
  const source = `${prelude}\n#line 1 "solution.cpp"\n${user}\n#line 1 "harness.cpp"\n${support({ list, tree })}${mode === 'design' ? mainDesign(sig) : mainFunction(sig)}`;
  return { source, longRewritten };
}
