#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        adj[b].push_back(a);
    }
    vector<int> team(n + 1, 0);
    for (int s = 1; s <= n; s++) {
        if (team[s]) continue;
        team[s] = 1;
        vector<int> queue = {s};
        for (size_t h = 0; h < queue.size(); h++) {
            int v = queue[h];
            for (int u : adj[v]) {
                if (!team[u]) {
                    team[u] = 3 - team[v];
                    queue.push_back(u);
                } else if (team[u] == team[v]) {
                    cout << "IMPOSSIBLE\n";
                    return 0;
                }
            }
        }
    }
    string out;
    for (int v = 1; v <= n; v++) {
        out += char('0' + team[v]);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
