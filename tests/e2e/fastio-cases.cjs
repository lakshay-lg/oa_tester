// I/O patterns for the fast cin/cout shim (judge/fastio-cpp.js). run-fastio.cjs compiles each natively
// with g++ for the expected output, then checks the browser build (with the shim) prints the same bytes.
const nums = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(' ');

module.exports = [
  { name: 'sum until EOF', code: 'int main(){ios::sync_with_stdio(false);cin.tie(nullptr);long long s=0;int x;while(cin>>x)s+=x;cout<<s<<"\\n";}', input: nums(200000, (i) => (i * 7919) % 1000003 - 500000) + '\n', perf: true },
  { name: 'extremes and endl', code: 'int main(){int n;cin>>n;for(int i=0;i<n;i++){long long x;cin>>x;cout<<x<<(i%2?"\\n":" ")<<flush;}cout<<endl;unsigned long long u;cin>>u;cout<<u<<endl;}', input: '4\n-9223372036854775808 9223372036854775807 0 -1\n18446744073709551615\n' },
  { name: 'words', code: 'int main(){string w;vector<string> v;while(cin>>w)v.push_back(w);reverse(v.begin(),v.end());for(auto&s:v)cout<<s<<\' \';cout<<\'\\n\';}', input: 'the quick  brown\tfox\n\njumps over\r\nthe lazy dog' },
  { name: 'getline after >>', code: 'int main(){int n;cin>>n;cin.ignore();string line;for(int i=0;i<n;i++){getline(cin,line);cout<<i<<":"<<line<<"|"<<line.size()<<"\\n";}}', input: '3\nhello world\n  spaced  line \n\n' },
  { name: 'getline loop', code: 'int main(){string s;int k=0;while(getline(cin,s))cout<<++k<<" "<<s.size()<<\'\\n\';}', input: 'a\nbb\n\nccc' },
  { name: 'chars', code: 'int main(){char c;int letters=0,digits=0;while(cin>>c){if(isalpha(c))letters++;else if(isdigit(c))digits++;}cout<<letters<<" "<<digits<<"\\n";}', input: 'ab12 c\n3d e4 ' },
  { name: 'noskipws chars', code: 'int main(){char c;int spaces=0,total=0;cin>>noskipws;while(cin>>c){total++;if(c==\' \')spaces++;}cout<<total<<" "<<spaces<<"\\n";}', input: 'a b  c\n' },
  { name: 'doubles fixed', code: 'int main(){double a;vector<double> v;while(cin>>a)v.push_back(a);cout<<fixed<<setprecision(6);for(double x:v)cout<<x<<\' \';cout<<"\\n"<<setprecision(2)<<accumulate(v.begin(),v.end(),0.0)<<endl;}', input: '3.14159 -2.5 1e-3 7 0.000001 1E5 -0' },
  { name: 'hex manipulators', code: 'int main(){int x;cin>>hex>>x;cout<<hex<<x<<dec<<\' \'<<x<<\' \'<<oct<<x<<dec<<"\\n";int y;cin>>dec>>y;cout<<y+1<<"\\n";}', input: 'ff 41' },
  { name: 'case lines with doubles', code: 'int main(){int t;cin>>t;for(int i=1;i<=t;i++){double a,b;cin>>a>>b;cout<<"Case #"<<i<<": "<<a/b<<\' \'<<(long long)(a*b)<<\'\\n\';}}', input: '3\n1 3\n10 4\n7.5 2\n' },
  { name: 'big output', code: 'int main(){ios::sync_with_stdio(0);cin.tie(0);int n;cin>>n;for(int i=1;i<=n;i++)cout<<i<<(i%10?\' \':\'\\n\');}', input: '200000\n', perf: true },
  { name: 'custom operators', code: 'struct P{int a,b;};ostream& operator<<(ostream& o,const P& p){return o<<"("<<p.a<<","<<p.b<<")";}istream& operator>>(istream& i,P& p){return i>>p.a>>p.b;}int main(){vector<P> v(3);for(auto&p:v)cin>>p;for(auto&p:v)cout<<p<<\' \';cout<<\'\\n\';}', input: '1 2 3 4 5 6' },
  { name: 'unsigned short size_t', code: 'int main(){unsigned a;short b;size_t c;unsigned short d;cin>>a>>b>>c>>d;cout<<a<<" "<<b<<" "<<c<<" "<<d<<"\\n";}', input: '4000000000 -123 12345678 65535' },
  { name: 'pairs until EOF (odd count)', code: 'int main(){int a,b,k=0;while(cin>>a>>b)cout<<a+b<<\' \',k++;cout<<"|"<<k<<"|"<<cin.eof()<<"\\n";}', input: '1 2 3 4 5' },
  { name: 'peek and get', code: 'int main(){int n;cin>>n;char c=cin.get();cout<<n<<"["<<(int)c<<"]";while(cin.peek()!=EOF){char d=cin.get();if(d!=\'\\n\')cout<<d;}cout<<"\\n";}', input: '42\nxyz\n' },
  { name: 'overflow sets fail', code: 'int main(){int x=7;cin>>x;cout<<cin.fail()<<" "<<x<<"\\n";cin.clear();long long y;cin>>y;cout<<y<<"\\n";}', input: '99999999999 5' },
  { name: 'bad token sets fail', code: 'int main(){int x=7;cin>>x;cout<<cin.fail()<<" "<<x<<"\\n";cin.clear();string s;cin>>s;cout<<s<<"\\n";}', input: 'abc 5' },
  { name: 'std:: qualified only', code: '#include <iostream>\nint main(){int n; std::cin >> n; long long s = 0; for (int i = 0; i < n; i++) { int x; std::cin >> x; s += x; } std::cout << s << std::endl;}', input: '3 1 2 3' },
  { name: 'printf mixed (shim off for output)', code: 'int main(){int n;cin>>n;for(int i=0;i<n;i++){printf("%d ",i);cout<<i*2<<\' \';}cout<<endl;}', input: '5' },
  { name: 'scanf mixed (shim off for input)', code: 'int main(){int n;scanf("%d",&n);int s=0;for(int i=0;i<n;i++){int x;cin>>x;s+=x;}cout<<s<<"\\n";}', input: '3 4 5 6' },
  { name: 'bool and boolalpha', code: 'int main(){int a,b;cin>>a>>b;cout<<(a<b)<<\' \'<<boolalpha<<(a<b)<<\' \'<<noboolalpha<<(a>b)<<"\\n";}', input: '1 2' },
  { name: 'setw and fill', code: 'int main(){int x;cin>>x;cout<<setw(6)<<x<<"|"<<setfill(\'0\')<<setw(4)<<7<<"|"<<left<<setw(5)<<"ab"<<"|\\n";}', input: '42' },
  { name: 'showpos', code: 'int main(){cout<<showpos<<5<<\' \'<<-3<<noshowpos<<\' \'<<5<<"\\n";}', input: '' },
  { name: 'char array input', code: 'int main(){char buf[64];cin>>buf;cout<<buf<<\' \'<<strlen(buf)<<"\\n";}', input: '  hello there' },
  { name: 'tie idioms', code: 'int main(){cin.tie(0)->sync_with_stdio(0);cout.tie(0);ios_base::sync_with_stdio(false);int n;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;sort(a.begin(),a.end());for(int x:a)cout<<x<<\' \';cout<<\'\\n\';}', input: '5\n3 1 4 1 5' },
  { name: 'string ops and cerr', code: 'int main(){string a,b;cin>>a>>b;cerr<<"debug "<<a<<endl;string c=a+b;cout<<c<<\' \'<<c.size()<<\' \'<<string(3,\'x\')<<\'\\n\';}', input: 'foo bar' },
  { name: 'exit inside', code: 'int main(){int n;cin>>n;cout<<"start "<<n<<\'\\n\';if(n>0){cout<<"bye\\n";exit(0);}cout<<"never\\n";}', input: '1' },
  { name: 'many cin strings perf', code: 'int main(){ios::sync_with_stdio(false);cin.tie(nullptr);string w;size_t s=0;while(cin>>w)s+=w.size();cout<<s<<"\\n";}', input: nums(150000, (i) => 'w' + ((i * 31) % 9973)) + '\n', perf: true },
];
