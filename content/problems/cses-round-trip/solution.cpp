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
    vector<int> parent(n + 1, -1), next(n + 1, 0);  // next: index of the next neighbour to look at
    for (int s = 1; s <= n; s++) {
        if (parent[s] != -1) continue;
        parent[s] = 0;
        vector<int> stack = {s};
        while (!stack.empty()) {
            int v = stack.back();
            if (next[v] == (int)adj[v].size()) {
                stack.pop_back();
                continue;
            }
            int u = adj[v][next[v]++];
            if (u == parent[v]) continue;
            if (parent[u] == -1) {
                parent[u] = v;
                stack.push_back(u);
                continue;
            }
            // u is an ancestor of v: the tree path from u down to v plus the road v - u is a cycle.
            vector<int> trip = {u};
            for (int x = v; x != u; x = parent[x]) trip.push_back(x);
            trip.push_back(u);
            string out = to_string(trip.size()) + "\n";
            for (size_t i = 0; i < trip.size(); i++) {
                out += to_string(trip[i]);
                out += i + 1 < trip.size() ? ' ' : '\n';
            }
            cout << out;
            return 0;
        }
    }
    cout << "IMPOSSIBLE\n";
}
