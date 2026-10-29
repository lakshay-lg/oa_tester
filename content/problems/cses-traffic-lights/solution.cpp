#include <bits/stdc++.h>
using namespace std;

// Offline: with every light in place, remove them in reverse order. Removing a light merges its two
// neighbouring gaps, so the longest gap only grows and needs no multiset.
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int x, n;
    cin >> x >> n;
    vector<int> p(n);
    for (auto& v : p) cin >> v;
    vector<int> s = p;
    s.push_back(0);
    s.push_back(x);
    sort(s.begin(), s.end());
    int m = s.size();
    vector<int> left(m), right(m);
    for (int i = 0; i < m; i++) { left[i] = i - 1; right[i] = i + 1; }
    int best = 0;
    for (int i = 0; i + 1 < m; i++) best = max(best, s[i + 1] - s[i]);
    vector<int> ans(n);
    for (int i = n - 1; i >= 0; i--) {
        ans[i] = best;
        int k = lower_bound(s.begin(), s.end(), p[i]) - s.begin();
        int l = left[k], r = right[k];
        right[l] = r;
        left[r] = l;
        best = max(best, s[r] - s[l]);
    }
    string out;
    for (int i = 0; i < n; i++) { out += to_string(ans[i]); out += i + 1 < n ? ' ' : '\n'; }
    cout << out;
}
