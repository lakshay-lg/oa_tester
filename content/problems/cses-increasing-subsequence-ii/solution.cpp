#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1000000007;
    int n;
    cin >> n;
    vector<int> x(n);
    for (auto& v : x) cin >> v;
    vector<int> vals(x);
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    int m = vals.size();
    vector<int> fen(m + 1, 0);  // Fenwick tree over value ranks
    long long total = 0;
    for (int v : x) {
        int r = int(lower_bound(vals.begin(), vals.end(), v) - vals.begin()) + 1;
        long long ends = 1;  // the subsequence made of v alone
        for (int i = r - 1; i > 0; i -= i & -i) ends += fen[i];
        ends %= MOD;
        for (int i = r; i <= m; i += i & -i) fen[i] = (fen[i] + ends) % MOD;
        total += ends;
    }
    cout << total % MOD << "\n";
}
