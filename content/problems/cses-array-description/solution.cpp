#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long MOD = 1000000007;
    int n, m;
    cin >> n >> m;
    vector<int> x(n);
    for (auto& v : x) cin >> v;
    vector<long long> ways(m + 2, 0), next(m + 2, 0);  // indices 0 and m + 1 stay 0
    for (int v = 1; v <= m; v++) ways[v] = (x[0] == 0 || x[0] == v);
    for (int i = 1; i < n; i++) {
        for (int v = 1; v <= m; v++)
            next[v] = (x[i] == 0 || x[i] == v) ? (ways[v - 1] + ways[v] + ways[v + 1]) % MOD : 0;
        swap(ways, next);
    }
    long long total = 0;
    for (int v = 1; v <= m; v++) total += ways[v];
    cout << total % MOD << "\n";
}
