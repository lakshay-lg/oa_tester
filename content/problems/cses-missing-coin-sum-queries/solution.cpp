#include <bits/stdc++.h>
using namespace std;

const int LEVELS = 30;  // level k: values in [2^k, 2^(k+1)); every value is below 2^30

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> count((size_t)(n + 1) * LEVELS, 0);  // count[i * LEVELS + k]: coins of level k among the first i
    vector<vector<long long>> sums(LEVELS, vector<long long>(1, 0));  // per level, prefix sums in position order
    vector<vector<int>> coins(LEVELS);
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        int k = 31 - __builtin_clz(x);
        copy(count.begin() + (size_t)(i - 1) * LEVELS, count.begin() + (size_t)i * LEVELS, count.begin() + (size_t)i * LEVELS);
        count[(size_t)i * LEVELS + k]++;
        coins[k].push_back(x);
        sums[k].push_back(sums[k].back() + x);
    }
    // Per level, a sparse table of minimums over its coins: low[k][j][i] = min of coins[k][i .. i + 2^j).
    vector<vector<vector<int>>> low(LEVELS);
    for (int k = 0; k < LEVELS; k++) {
        int m = coins[k].size();
        if (!m) continue;
        low[k].push_back(coins[k]);
        for (int j = 1; (1 << j) <= m; j++) {
            vector<int> row(m - (1 << j) + 1);
            for (int i = 0; i + (1 << j) <= m; i++) row[i] = min(low[k][j - 1][i], low[k][j - 1][i + (1 << (j - 1))]);
            low[k].push_back(move(row));
        }
    }
    while (q--) {
        int a, b;
        cin >> a >> b;
        long long reach = 1;  // smallest sum not reachable yet
        for (int k = 0; k < LEVELS; k++) {
            int lo = count[(size_t)(a - 1) * LEVELS + k], hi = count[(size_t)b * LEVELS + k];  // coins [lo, hi) of level k
            if (lo == hi) continue;
            int j = 31 - __builtin_clz(hi - lo);
            int smallest = min(low[k][j][lo], low[k][j][hi - (1 << j)]);
            if (smallest > reach) break;
            reach += sums[k][hi] - sums[k][lo];
        }
        cout << reach << "\n";
    }
}
