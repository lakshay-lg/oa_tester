// Fast cin/cout for in-browser builds of full programs.
//
// The wasm sysroot's libc++ is very slow at iostream extraction and insertion: `cin >> int` costs about
// 2 µs per number and `cout << int` about 0.7 µs (scanf/printf are 20-40x faster), so a correct
// cin-based solution would look several times slower than on a real judge. For browser builds,
// `cin` and `cout` are replaced by streams derived from std::istream / std::ostream with buffered
// stdin/stdout and fast overloads for integers, chars and strings. Every other operation (manipulators,
// hex, setw, doubles, user-defined operators, getline, ignore, peek) goes through the standard
// implementation on the same buffer, so behaviour is unchanged; only the speed differs.
//
// Programs that also use C stdio on the same stream (scanf, getchar, printf, puts, freopen, ...) are
// left alone, because separate buffers could reorder or desynchronise their I/O.

const USES_C_INPUT = /\b(?:scanf|getchar|getchar_unlocked|gets|fgets|fgetc|getc|getc_unlocked|fread|fscanf|freopen|read)\s*\(|\bstdin\b/;
const USES_C_OUTPUT = /\b(?:printf|puts|putchar|putchar_unlocked|fputs|fputc|putc|fwrite|vprintf|fflush|freopen|write)\s*\(|\bfprintf\s*\((?!\s*stderr)|\bstdout\b/;

/** Which halves of the shim are safe for this source. */
export function fastioPlan(code) {
  const uses = (re) => re.test(code);
  return { input: /\bcin\b/.test(code) && !uses(USES_C_INPUT), output: /\bcout\b/.test(code) && !uses(USES_C_OUTPUT) };
}

const COMMON = String.raw`
#include <bits/stdc++.h>
#include <unistd.h>
namespace std {
namespace __arena_io {
inline bool is_space(int c) { return c == ' ' || (c >= '\t' && c <= '\r'); }
}
}
`;

const INPUT = String.raw`
namespace std {
namespace __arena_io {
struct inbuf : streambuf {
  char b[1 << 16];
  int_type underflow() override {
    ssize_t n = ::read(0, b, sizeof b);
    if (n <= 0) return traits_type::eof();
    setg(b, b, b + n);
    return traits_type::to_int_type(*gptr());
  }
};
}
struct __arena_istream : istream {
  __arena_istream() : istream(new __arena_io::inbuf) {}
};
namespace __arena_io {
inline int skip(streambuf* sb) { int c = sb->sgetc(); while (c != EOF && is_space(c)) c = sb->snextc(); return c; }
inline bool plain(__arena_istream& in) {
  ios_base::fmtflags f = in.flags();
  return (f & ios_base::skipws) && ((f & ios_base::basefield) == ios_base::dec || (f & ios_base::basefield) == 0);
}
template <class T> __arena_istream& read_int(__arena_istream& in, T& out) {
  if (!plain(in)) { static_cast<istream&>(in) >> out; return in; }
  if (!in.good()) { in.setstate(ios_base::failbit); return in; }
  streambuf* sb = in.rdbuf();
  int c = skip(sb);
  if (c == EOF) { in.setstate(ios_base::eofbit | ios_base::failbit); return in; }
  bool neg = false;
  if (c == '-' || c == '+') { neg = c == '-'; c = sb->snextc(); }
  if (c == EOF || c < '0' || c > '9') { out = 0; in.setstate(c == EOF ? ios_base::eofbit | ios_base::failbit : ios_base::failbit); return in; }
  typedef typename make_unsigned<T>::type U;
  const U lim = numeric_limits<U>::max();
  U v = 0;
  bool over = false;
  do {
    unsigned d = unsigned(c - '0');
    if (v > (lim - d) / 10) over = true;
    v = U(v * 10 + d);
    c = sb->snextc();
  } while (c != EOF && c >= '0' && c <= '9');
  if (c == EOF) in.setstate(ios_base::eofbit);
  if (is_signed<T>::value) {
    U maxpos = U(numeric_limits<T>::max());
    if (over || v > maxpos + (neg ? 1u : 0u)) { in.setstate(ios_base::failbit); out = neg ? numeric_limits<T>::min() : numeric_limits<T>::max(); return in; }
  } else if (over) { in.setstate(ios_base::failbit); out = numeric_limits<T>::max(); return in; }
  out = neg ? T(U(0) - v) : T(v);
  return in;
}
template <class T, class F> __arena_istream& read_float(__arena_istream& in, T& out, F conv) {
  if (!(in.flags() & ios_base::skipws)) { static_cast<istream&>(in) >> out; return in; }
  if (!in.good()) { in.setstate(ios_base::failbit); return in; }
  streambuf* sb = in.rdbuf();
  int c = skip(sb);
  if (c == EOF) { in.setstate(ios_base::eofbit | ios_base::failbit); return in; }
  char buf[160];
  int n = 0;
  while (c != EOF && n < 159 && ((c >= '0' && c <= '9') || c == '.' || c == '-' || c == '+' || c == 'e' || c == 'E')) { buf[n++] = char(c); c = sb->snextc(); }
  buf[n] = 0;
  if (c == EOF) in.setstate(ios_base::eofbit);
  char* end = nullptr;
  T v = conv(buf, &end);
  if (n == 0 || end != buf + n) { out = 0; in.setstate(ios_base::failbit); return in; }
  out = v;
  return in;
}
}
inline __arena_istream& operator>>(__arena_istream& in, short& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, unsigned short& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, int& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, unsigned& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, long& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, unsigned long& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, long long& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, unsigned long long& x) { return __arena_io::read_int(in, x); }
inline __arena_istream& operator>>(__arena_istream& in, double& x) { return __arena_io::read_float(in, x, [](const char* s, char** e) { return strtod(s, e); }); }
inline __arena_istream& operator>>(__arena_istream& in, float& x) { return __arena_io::read_float(in, x, [](const char* s, char** e) { return strtof(s, e); }); }
inline __arena_istream& operator>>(__arena_istream& in, long double& x) { return __arena_io::read_float(in, x, [](const char* s, char** e) { return strtold(s, e); }); }
inline __arena_istream& operator>>(__arena_istream& in, char& ch) {
  if (!(in.flags() & ios_base::skipws)) { static_cast<istream&>(in) >> ch; return in; }
  if (!in.good()) { in.setstate(ios_base::failbit); return in; }
  int c = __arena_io::skip(in.rdbuf());
  if (c == EOF) { in.setstate(ios_base::eofbit | ios_base::failbit); return in; }
  ch = char(c);
  in.rdbuf()->sbumpc();
  return in;
}
inline __arena_istream& operator>>(__arena_istream& in, string& s) {
  if (in.width() > 0 || !(in.flags() & ios_base::skipws)) { static_cast<istream&>(in) >> s; return in; }
  if (!in.good()) { in.setstate(ios_base::failbit); return in; }
  streambuf* sb = in.rdbuf();
  s.clear();
  int c = __arena_io::skip(sb);
  if (c == EOF) { in.setstate(ios_base::eofbit | ios_base::failbit); return in; }
  do { s.push_back(char(c)); c = sb->snextc(); } while (c != EOF && !__arena_io::is_space(c));
  if (c == EOF) in.setstate(ios_base::eofbit);
  return in;
}
inline __arena_istream& operator>>(__arena_istream& in, istream& (*f)(istream&)) { f(in); return in; }
inline __arena_istream& operator>>(__arena_istream& in, ios_base& (*f)(ios_base&)) { f(in); return in; }
inline __arena_istream& operator>>(__arena_istream& in, basic_ios<char>& (*f)(basic_ios<char>&)) { f(in); return in; }
// Anything else (user-defined types, setw, bitset, ...) uses the standard operator and keeps the fast type.
template <class T>
inline auto operator>>(__arena_istream& in, T&& v) -> decltype(declval<istream&>() >> std::forward<T>(v), declval<__arena_istream&>()) {
  static_cast<istream&>(in) >> std::forward<T>(v);
  return in;
}
static __arena_istream __arena_cin;
}
#define cin __arena_cin
`;

const OUTPUT = String.raw`
namespace std {
namespace __arena_io {
struct outbuf : streambuf {
  char b[1 << 16];
  outbuf() { setp(b, b + sizeof b); }
  bool put(const char* p, size_t n) { while (n) { ssize_t k = ::write(1, p, n); if (k <= 0) return false; p += k; n -= size_t(k); } return true; }
  bool drain() { bool ok = put(pbase(), size_t(pptr() - pbase())); setp(b, b + sizeof b); return ok; }
  int_type overflow(int_type c) override {
    if (!drain()) return traits_type::eof();
    if (!traits_type::eq_int_type(c, traits_type::eof())) { *pptr() = traits_type::to_char_type(c); pbump(1); }
    return traits_type::not_eof(c);
  }
  streamsize xsputn(const char* s, streamsize n) override {
    if (n <= epptr() - pptr()) { memcpy(pptr(), s, size_t(n)); pbump(int(n)); return n; }
    if (!drain()) return 0;
    if (n >= streamsize(sizeof b / 2)) return put(s, size_t(n)) ? n : 0;
    memcpy(pptr(), s, size_t(n)); pbump(int(n));
    return n;
  }
  int sync() override { return drain() ? 0 : -1; }
};
}
struct __arena_ostream : ostream {
  __arena_ostream() : ostream(new __arena_io::outbuf) {}
  ~__arena_ostream() { flush(); }
};
namespace __arena_io {
inline bool plain(__arena_ostream& o) {
  ios_base::fmtflags f = o.flags();
  return o.width() == 0 && !(f & ios_base::showpos) && ((f & ios_base::basefield) == ios_base::dec || (f & ios_base::basefield) == 0);
}
template <class T> __arena_ostream& write_int(__arena_ostream& o, T v) {
  if (!plain(o)) { static_cast<ostream&>(o) << v; return o; }
  if (!o.good()) return o;
  char buf[24];
  char* end = buf + sizeof buf;
  char* p = end;
  typedef typename make_unsigned<T>::type U;
  bool neg = is_signed<T>::value && v < T(0);
  U u = neg ? U(U(0) - U(v)) : U(v);
  do { *--p = char('0' + u % 10); u = U(u / 10); } while (u);
  if (neg) *--p = '-';
  o.rdbuf()->sputn(p, end - p);
  return o;
}
inline __arena_ostream& write_str(__arena_ostream& o, const char* s, size_t n) {
  if (o.width() != 0) { static_cast<ostream&>(o) << string(s, n); return o; }
  if (o.good()) o.rdbuf()->sputn(s, streamsize(n));
  return o;
}
}
inline __arena_ostream& operator<<(__arena_ostream& o, short v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, unsigned short v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, int v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, unsigned v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, long v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, unsigned long v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, long long v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, unsigned long long v) { return __arena_io::write_int(o, v); }
inline __arena_ostream& operator<<(__arena_ostream& o, char c) {
  if (o.width() != 0) { static_cast<ostream&>(o) << c; return o; }
  if (o.good()) o.rdbuf()->sputc(c);
  return o;
}
inline __arena_ostream& operator<<(__arena_ostream& o, const char* s) { if (!s) { static_cast<ostream&>(o) << s; return o; } return __arena_io::write_str(o, s, strlen(s)); }
inline __arena_ostream& operator<<(__arena_ostream& o, char* s) { return o << static_cast<const char*>(s); }
inline __arena_ostream& operator<<(__arena_ostream& o, const string& s) { return __arena_io::write_str(o, s.data(), s.size()); }
inline __arena_ostream& operator<<(__arena_ostream& o, string& s) { return __arena_io::write_str(o, s.data(), s.size()); }
inline __arena_ostream& operator<<(__arena_ostream& o, string&& s) { return __arena_io::write_str(o, s.data(), s.size()); }
inline __arena_ostream& operator<<(__arena_ostream& o, string_view s) { return __arena_io::write_str(o, s.data(), s.size()); }
inline __arena_ostream& operator<<(__arena_ostream& o, ostream& (*f)(ostream&)) { f(o); return o; }
inline __arena_ostream& operator<<(__arena_ostream& o, ios_base& (*f)(ios_base&)) { f(o); return o; }
inline __arena_ostream& operator<<(__arena_ostream& o, basic_ios<char>& (*f)(basic_ios<char>&)) { f(o); return o; }
// Anything else (doubles, bool, setprecision, user-defined types, ...) uses the standard operator.
template <class T>
inline auto operator<<(__arena_ostream& o, T&& v) -> decltype(declval<ostream&>() << std::forward<T>(v), declval<__arena_ostream&>()) {
  static_cast<ostream&>(o) << std::forward<T>(v);
  return o;
}
static __arena_ostream __arena_cout;
}
#define cout __arena_cout
`;

/** The prelude placed before the user's code (empty when neither half applies). */
export function fastioPrelude(plan) {
  if (!plan.input && !plan.output) return '';
  return COMMON + (plan.input ? INPUT : '') + (plan.output ? OUTPUT : '');
}
