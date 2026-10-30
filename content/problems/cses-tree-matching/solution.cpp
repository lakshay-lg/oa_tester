#include <bits/stdc++.h>
using namespace std;

// Nodes in BFS order from `root`, with each node's parent (0 for the root) and depth.
void bfs(const vector<vector<int>>& adj, int root, vector<int>& order, vector<int>& parent, vector<int>& depth) {
    int n = adj.size() - 1;
    order.assign(1, root);
    parent.assign(n + 1, 0);
    depth.assign(n + 1, 0);
    for (size_t i = 0; i < order.size(); i++) {
        int v = order[i];
        for (int u : adj[v])
            if (u != parent[v]) {
                parent[u] = v;
                depth[u] = depth[v] + 1;
                order.push_back(u);
            }
    }
}

vector<vector<int>> readTree(int n) {
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        adj[b].push_back(a);
    }
    return adj;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    auto adj = readTree(n);
    vector<int> order, parent, depth;
    bfs(adj, 1, order, parent, depth);
    vector<char> matched(n + 1, 0);
    int pairs = 0;
    for (int i = n - 1; i > 0; i--) {  // children before their parents
        int v = order[i], p = parent[v];
        if (!matched[v] && !matched[p]) {
            matched[v] = matched[p] = 1;
            pairs++;
        }
    }
    cout << pairs << "\n";
}
