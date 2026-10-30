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
    }
    vector<int> color(n + 1, 0), parent(n + 1, 0), next(n + 1, 0);  // 0 white, 1 grey, 2 black
    for (int s = 1; s <= n; s++) {
        if (color[s]) continue;
        vector<int> stack = {s};
        color[s] = 1;
        while (!stack.empty()) {
            int v = stack.back();
            if (next[v] == (int)adj[v].size()) {
                color[v] = 2;
                stack.pop_back();
                continue;
            }
            int u = adj[v][next[v]++];
            if (color[u] == 0) {
                color[u] = 1;
                parent[u] = v;
                stack.push_back(u);
            } else if (color[u] == 1) {  // u is on the current path: a cycle u -> ... -> v -> u
                vector<int> trip = {u};
                for (int x = v; x != u; x = parent[x]) trip.push_back(x);
                trip.push_back(u);
                reverse(trip.begin(), trip.end());
                cout << trip.size() << "\n";
                for (size_t i = 0; i < trip.size(); i++) cout << trip[i] << (i + 1 < trip.size() ? ' ' : '\n');
                return 0;
            }
        }
    }
    cout << "IMPOSSIBLE\n";
}
