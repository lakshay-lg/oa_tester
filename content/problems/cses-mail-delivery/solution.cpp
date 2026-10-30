#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);  // (other crossing, street index)
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back({b, i});
        adj[b].push_back({a, i});
    }
    for (int v = 1; v <= n; v++)
        if (adj[v].size() % 2) {
            cout << "IMPOSSIBLE\n";
            return 0;
        }
    vector<char> used(m, 0);
    vector<int> next(n + 1, 0), stack = {1}, route;
    while (!stack.empty()) {
        int v = stack.back();
        while (next[v] < (int)adj[v].size() && used[adj[v][next[v]].second]) next[v]++;
        if (next[v] == (int)adj[v].size()) {
            route.push_back(v);
            stack.pop_back();
        } else {
            auto [u, id] = adj[v][next[v]++];
            used[id] = 1;
            stack.push_back(u);
        }
    }
    if ((int)route.size() != m + 1) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    string out;
    for (int i = 0; i <= m; i++) {
        out += to_string(route[i]);
        out += i < m ? ' ' : '\n';
    }
    cout << out;
}
