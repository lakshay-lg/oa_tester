#include <bits/stdc++.h>
using namespace std;

const int LEVELS = 18;  // 2^18 > 2·10^5
vector<int> up;          // up[v * LEVELS + j]: 2^j levels above v (the root is its own parent)
vector<int> depth;

// Fill the table in an order where every parent comes before its children.
void buildLifting(const vector<int>& parent, const vector<int>& order) {
    int n = parent.size() - 1;
    up.assign((size_t)(n + 1) * LEVELS, 1);
    for (int v : order) {
        int* row = &up[(size_t)v * LEVELS];
        row[0] = parent[v] ? parent[v] : 1;
        for (int j = 1; j < LEVELS; j++) row[j] = up[(size_t)row[j - 1] * LEVELS + j - 1];
    }
}

int lca(int a, int b) {
    if (depth[a] < depth[b]) swap(a, b);
    for (int j = LEVELS - 1; j >= 0; j--)
        if (depth[a] - (1 << j) >= depth[b]) a = up[(size_t)a * LEVELS + j];
    if (a == b) return a;
    for (int j = LEVELS - 1; j >= 0; j--)
        if (up[(size_t)a * LEVELS + j] != up[(size_t)b * LEVELS + j]) {
            a = up[(size_t)a * LEVELS + j];
            b = up[(size_t)b * LEVELS + j];
        }
    return up[(size_t)a * LEVELS];
}

// Nodes in BFS order from node 1, with each node's parent (0 for the root) and depth.
void bfs(const vector<vector<int>>& adj, vector<int>& order, vector<int>& parent, vector<int>& depth) {
    int n = adj.size() - 1;
    order.assign(1, 1);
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
    int n, m;
    cin >> n >> m;
    auto adj = readTree(n);
    vector<int> order, parent;
    bfs(adj, order, parent, depth);
    buildLifting(parent, order);
    vector<int> count(n + 1, 0);  // count[0] absorbs the "parent of the root" corrections
    while (m--) {
        int a, b;
        cin >> a >> b;
        int l = lca(a, b);
        count[a]++;
        count[b]++;
        count[l]--;
        count[parent[l]]--;
    }
    for (int i = n - 1; i > 0; i--) count[parent[order[i]]] += count[order[i]];  // subtree sums
    string out;
    for (int v = 1; v <= n; v++) {
        out += to_string(count[v]);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
