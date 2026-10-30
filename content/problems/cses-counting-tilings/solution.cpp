#include <bits/stdc++.h>
using namespace std;

int main() {
    const int MOD = 1000000007;
    int n, m;
    cin >> n >> m;
    // Cells are filled column by column, top to bottom. Bit r of the profile: is row r's next cell to fill
    // (in this column for rows not passed yet, in the next column for rows already passed) already covered?
    vector<int> dp(1 << n, 0), ndp(1 << n);
    dp[0] = 1;
    for (int c = 0; c < m; c++)
        for (int r = 0; r < n; r++) {
            fill(ndp.begin(), ndp.end(), 0);
            for (int mask = 0; mask < (1 << n); mask++) {
                int ways = dp[mask];
                if (!ways) continue;
                auto add = [&](int to) {
                    ndp[to] += ways;
                    if (ndp[to] >= MOD) ndp[to] -= MOD;
                };
                if (mask >> r & 1) {  // covered by a tile from the left
                    add(mask ^ (1 << r));
                    continue;
                }
                if (c + 1 < m) add(mask | (1 << r));                                 // horizontal tile
                if (r + 1 < n && !(mask >> (r + 1) & 1)) add(mask | (1 << (r + 1)));  // vertical tile
            }
            swap(dp, ndp);
        }
    cout << dp[0] << "\n";
}
