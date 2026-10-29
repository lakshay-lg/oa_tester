#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> x(n), y(n), ord(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
    iota(ord.begin(), ord.end(), 0);
    sort(ord.begin(), ord.end(), [&](int a, int b) { return x[a] != x[b] ? x[a] < x[b] : y[a] > y[b]; });
    vector<int> contains(n), contained(n);
    int maxY = 0;
    for (int i : ord) { contained[i] = maxY >= y[i]; maxY = max(maxY, y[i]); }
    int minY = INT_MAX;
    for (int t = n - 1; t >= 0; t--) { int i = ord[t]; contains[i] = minY <= y[i]; minY = min(minY, y[i]); }
    string out;
    for (int i = 0; i < n; i++) { out += char('0' + contains[i]); out += i + 1 < n ? ' ' : '\n'; }
    for (int i = 0; i < n; i++) { out += char('0' + contained[i]); out += i + 1 < n ? ' ' : '\n'; }
    cout << out;
}
