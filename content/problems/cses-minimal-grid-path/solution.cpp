#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<string> g(n);
    for (auto& row : g) cin >> row;
    string ans(1, g[0][0]);
    vector<int> cur = {0}, cand;  // a cell on diagonal k is identified by its row (its column is k - row)
    vector<char> mark(n, 0);
    for (int k = 0; k + 1 <= 2 * n - 2; k++) {
        cand.clear();
        for (int i : cur) {
            int j = k - i;
            if (j + 1 < n && !mark[i]) { mark[i] = 1; cand.push_back(i); }              // right
            if (i + 1 < n && !mark[i + 1]) { mark[i + 1] = 1; cand.push_back(i + 1); }  // down
        }
        char best = 'Z';
        for (int i : cand) best = min(best, g[i][k + 1 - i]);
        cur.clear();
        for (int i : cand) {
            mark[i] = 0;
            if (g[i][k + 1 - i] == best) cur.push_back(i);
        }
        ans += best;
    }
    cout << ans << "\n";
}
