// Each case: problem id, language, optional code override, expected verdict(s).
module.exports = [
  { name: 'cpp reference', id: 'sum-pairs', lang: 'cpp', expect: ['AC'] },
  { name: 'cpp reference (cached compile)', id: 'sum-pairs', lang: 'cpp', expect: ['AC'] },
  { name: 'python reference', id: 'sum-pairs', lang: 'python', expect: ['AC'] },
  { name: 'cpp run examples', id: 'sum-pairs', lang: 'cpp', kind: 'run', expect: ['AC'] },
  { name: 'cpp unordered pairs (WA)', id: 'sum-pairs', lang: 'cpp', expect: ['WA'], code: `
long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) {
    sort(arr.begin(), arr.end());
    long long c = 0;
    int n = arr.size();
    for (int i = 0; i < n; i++) for (int j = i; j < n && j < i + 50; j++) if ((long long)arr[i] + arr[j] >= lowerLimit && (long long)arr[i] + arr[j] <= upperLimit) c++;
    return c;
}` },
  { name: 'cpp int overflow (WA)', id: 'sum-pairs', lang: 'cpp', expect: ['WA'], code: `
long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) {
    sort(arr.begin(), arr.end());
    int count = 0;
    for (int v : arr) count += upper_bound(arr.begin(), arr.end(), upperLimit - v) - lower_bound(arr.begin(), arr.end(), lowerLimit - v);
    return count;
}` },
  { name: 'cpp O(n^2) (TLE)', id: 'sum-pairs', lang: 'cpp', expect: ['TLE'], code: `
long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) {
    long count = 0; int n = arr.size();
    for (int x = 0; x < n; x++) for (int y = 0; y < n; y++) { long s = (long)arr[x] + arr[y]; if (s >= lowerLimit && s <= upperLimit) count++; }
    return count;
}` },
  { name: 'cpp compile error (CE)', id: 'sum-pairs', lang: 'cpp', expect: ['CE'], code: `long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) { return undefinedThing; }` },
  { name: 'cpp crash (RE)', id: 'sum-pairs', lang: 'cpp', expect: ['RE'], code: `long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) { int *p = nullptr; vector<int> v; return v.at(arr.size() + 5); }` },
  { name: 'cpp infinite loop (TLE)', id: 'sum-pairs', lang: 'cpp', kind: 'run', expect: ['TLE'], code: `long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) { volatile long x = 0; while (true) x++; return x; }` },
  { name: 'python O(n^2) (TLE)', id: 'sum-pairs', lang: 'python', expect: ['TLE'], code: `
def getNumberOfPairs(arr, lowerLimit, upperLimit):
    n = len(arr)
    return sum(1 for x in range(n) for y in range(n) if lowerLimit <= arr[x] + arr[y] <= upperLimit)
` },
  { name: 'python syntax error (CE)', id: 'sum-pairs', lang: 'python', kind: 'run', expect: ['CE'], code: `def getNumberOfPairs(arr, lowerLimit, upperLimit)\n    return 0\n` },
  { name: 'python exception (RE)', id: 'sum-pairs', lang: 'python', kind: 'run', expect: ['RE'], code: `def getNumberOfPairs(arr, lowerLimit, upperLimit):\n    return arr[10**9]\n` },
  { name: 'cpp complexity probe', id: 'sum-pairs', lang: 'cpp', kind: 'probe', expect: ['AC'] },
  { name: 'python complexity probe', id: 'sum-pairs', lang: 'python', kind: 'probe', expect: ['AC'] },
  { name: 'python stdio exception (RE)', id: 'count-nice-subarrays', lang: 'python', kind: 'run', expect: ['RE'], code: 'import sys\ndata = sys.stdin.read().split()\nprint(1 // 0)\n' },
  { name: 'python stdio wrong output (WA)', id: 'count-nice-subarrays', lang: 'python', kind: 'run', expect: ['WA'], code: 'print(0)\n' },
  { name: 'cpp stdio wrong output (WA)', id: 'count-nice-subarrays', lang: 'cpp', kind: 'run', expect: ['WA'], code: '#include <iostream>\nint main() { std::cout << 0 << std::endl; }\n' },
  { name: 'sql syntax error (RE)', id: 'prepaid-wallet-balance', lang: 'sql', kind: 'run', expect: ['RE'], code: 'SELEC 1;' },
];

// Every reference solution must be Accepted by the browser engines, in every language it ships.
const index = require('../../content/index.json');
for (const p of index.problems) {
  for (const lang of p.languages) module.exports.push({ name: `${p.id} ${lang} reference`, id: p.id, lang, expect: ['AC'], all: true });
}
