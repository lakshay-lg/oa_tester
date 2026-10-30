#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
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
    if ((int)order.size() < n) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    string out;
    for (int i = 0; i < n; i++) {
        out += to_string(order[i]);
        out += i + 1 < n ? ' ' : '\n';
    }
    cout << out;
}
