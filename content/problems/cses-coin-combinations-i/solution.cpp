#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1000000007;
    int n, x;
    cin >> n >> x;
    vector<int> c(n);
    for (auto& v : c) cin >> v;
    vector<int> ways(x + 1, 0);
    ways[0] = 1;
    for (int s = 1; s <= x; s++)
        for (int v : c)
            if (v <= s) {
                ways[s] += ways[s - v];
                if (ways[s] >= MOD) ways[s] -= MOD;
            }
    cout << ways[x] << "\n";
}
