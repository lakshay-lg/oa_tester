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
    vector<int> best(n + 1, 0), from(n + 1, 0);  // best: cities on the longest route from 1 (0: unreachable)
    best[1] = 1;
    for (int v : order) {
        if (!best[v]) continue;
        for (int u : adj[v])
            if (best[v] + 1 > best[u]) {
                best[u] = best[v] + 1;
                from[u] = v;
            }
    }
    if (!best[n]) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    vector<int> route = {n};
    while (route.back() != 1) route.push_back(from[route.back()]);
    reverse(route.begin(), route.end());
    string out = to_string(route.size()) + "\n";
    for (size_t i = 0; i < route.size(); i++) {
        out += to_string(route[i]);
        out += i + 1 < route.size() ? ' ' : '\n';
    }
    cout << out;
}
