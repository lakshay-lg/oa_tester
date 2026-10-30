#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1000000007;
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        indeg[b]++;
    }
    vector<int> order;
    for (int v = 1; v <= n; v++)
        if (!indeg[v]) order.push_back(v);
    for (size_t h = 0; h < order.size(); h++)
        for (int u : adj[order[h]])
            if (--indeg[u] == 0) order.push_back(u);
    vector<int> ways(n + 1, 0);
    ways[1] = 1;
    for (int v : order)
        for (int u : adj[v]) {
            ways[u] += ways[v];
            if (ways[u] >= MOD) ways[u] -= MOD;
        }
    cout << ways[n] << "\n";
}
