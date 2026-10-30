#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    const int LEVELS = 18;  // 2^18 > 2·10^5
    vector<vector<int>> up(LEVELS, vector<int>(n + 1, 0));  // up[j][v]: 2^j levels above v; 0 = nobody
    for (int v = 2; v <= n; v++) cin >> up[0][v];
    for (int j = 1; j < LEVELS; j++)
        for (int v = 1; v <= n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
    while (q--) {
        int x, k;
        cin >> x >> k;
        for (int j = 0; j < LEVELS && x; j++)
            if (k >> j & 1) x = up[j][x];
        cout << (x ? x : -1) << "\n";
    }
}
