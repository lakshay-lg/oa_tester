#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    int levels = 1;
    while ((1 << levels) <= n) levels++;
    vector<vector<int>> m(levels, vector<int>(n));  // m[j][i]: minimum of x[i .. i + 2^j)
    for (int i = 0; i < n; i++) cin >> m[0][i];
    for (int j = 1; j < levels; j++)
        for (int i = 0; i + (1 << j) <= n; i++) m[j][i] = min(m[j - 1][i], m[j - 1][i + (1 << (j - 1))]);
    while (q--) {
        int a, b;
        cin >> a >> b;
        a--;  // the range is [a, b) from here on
        int j = 31 - __builtin_clz(b - a);
        cout << min(m[j][a], m[j][b - (1 << j)]) << "\n";
    }
}
