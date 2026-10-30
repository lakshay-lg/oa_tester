#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1000000007;
    int n;
    cin >> n;
    vector<string> g(n);
    for (auto& row : g) cin >> row;
    vector<int> paths(n, 0);  // the current row; before an update it still holds the row above
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            if (g[i][j] == '*') { paths[j] = 0; continue; }
            if (i == 0 && j == 0) { paths[j] = 1; continue; }
            if (j > 0) {
                paths[j] += paths[j - 1];
                if (paths[j] >= MOD) paths[j] -= MOD;
            }
        }
    cout << paths[n - 1] << "\n";
}
