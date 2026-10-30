#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<long long, 3>> p(n);  // last day, first day, reward
    for (auto& [b, a, r] : p) cin >> a >> b >> r;
    sort(p.begin(), p.end());
    vector<long long> ends(n), best(n + 1, 0);
    for (int k = 0; k < n; k++) ends[k] = p[k][0];
    for (int k = 1; k <= n; k++) {
        auto [b, a, r] = p[k - 1];
        int j = lower_bound(ends.begin(), ends.end(), a) - ends.begin();  // projects ending before day a
        best[k] = max(best[k - 1], r + best[j]);
    }
    cout << best[n] << "\n";
}
