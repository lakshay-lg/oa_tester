#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1000000007;
    int n, m;
    cin >> n >> m;
    vector<vector<int>> out(n);  // parallel flights appear several times
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        out[a - 1].push_back(b - 1);
    }
    const int full = (1 << n) - 1;
    vector<int> ways((size_t)(full + 1) * n, 0);  // ways[S * n + v]
    ways[1 * n + 0] = 1;
    for (int S = 1; S <= full; S += 2) {  // every route starts at city 0, so S is odd
        if ((S >> (n - 1) & 1) && S != full) continue;  // city n - 1 must come last
        for (int v = 0; v < n; v++) {
            int w = ways[(size_t)S * n + v];
            if (!w) continue;
            for (int u : out[v]) {
                if (S >> u & 1) continue;
                int& d = ways[(size_t)(S | 1 << u) * n + u];
                d += w;
                if (d >= MOD) d -= MOD;
            }
        }
    }
    cout << ways[(size_t)full * n + n - 1] << "\n";
}
