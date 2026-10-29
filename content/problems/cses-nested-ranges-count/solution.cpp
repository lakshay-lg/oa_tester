#include <bits/stdc++.h>
using namespace std;

int m;
vector<int> fw;
void add(int i) { for (; i <= m; i += i & -i) fw[i]++; }
int sum(int i) { int s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 3>> r(n);  // left, -right, index: sorts by left ascending, right descending
    vector<int> ys(n);
    for (int i = 0; i < n; i++) { int x, y; cin >> x >> y; r[i] = {x, -y, i}; ys[i] = y; }
    sort(r.begin(), r.end());
    sort(ys.begin(), ys.end());
    ys.erase(unique(ys.begin(), ys.end()), ys.end());
    m = ys.size();
    vector<int> rk(n);  // compressed right end, in sorted order
    for (int t = 0; t < n; t++) rk[t] = int(lower_bound(ys.begin(), ys.end(), -r[t][1]) - ys.begin()) + 1;
    vector<int> contains(n), containedBy(n);
    fw.assign(m + 1, 0);
    for (int t = 0; t < n; t++) { containedBy[r[t][2]] = t - sum(rk[t] - 1); add(rk[t]); }
    fw.assign(m + 1, 0);
    for (int t = n - 1; t >= 0; t--) { contains[r[t][2]] = sum(rk[t]); add(rk[t]); }
    string out;
    out.reserve(14 * n);
    for (int i = 0; i < n; i++) { out += to_string(contains[i]); out += i + 1 < n ? ' ' : '\n'; }
    for (int i = 0; i < n; i++) { out += to_string(containedBy[i]); out += i + 1 < n ? ' ' : '\n'; }
    cout << out;
}
