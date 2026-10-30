#include <bits/stdc++.h>
using namespace std;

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
    int n, q;
    cin >> n >> q;
    vector<int> value(n + 1);
    for (int v = 1; v <= n; v++) cin >> value[v];
    auto adj = readTree(n);
    vector<int> order, parent, depth;
    bfs(adj, order, parent, depth);
    vector<int> size(n + 1, 1), heavy(n + 1, 0);
    for (int i = n - 1; i > 0; i--) size[parent[order[i]]] += size[order[i]];
    for (int i = n - 1; i > 0; i--) {
        int v = order[i], p = parent[v];
        if (!heavy[p] || size[v] > size[heavy[p]]) heavy[p] = v;
    }
    // Chains: start at every node that is not its parent's heavy child, follow heavy children.
    vector<int> head(n + 1), pos(n + 1);
    int next = 0;
    for (int v : order)
        if (v == 1 || heavy[parent[v]] != v)
            for (int u = v; u; u = heavy[u]) {
                head[u] = v;
                pos[u] = next++;
            }
    vector<int> tree(2 * n);  // max segment tree over positions
    for (int v = 1; v <= n; v++) tree[n + pos[v]] = value[v];
    for (int i = n - 1; i > 0; i--) tree[i] = max(tree[2 * i], tree[2 * i + 1]);
    auto best = [&](int l, int r) {  // maximum over positions l .. r
        int m = 0;
        for (l += n, r += n + 1; l < r; l >>= 1, r >>= 1) {
            if (l & 1) m = max(m, tree[l++]);
            if (r & 1) m = max(m, tree[--r]);
        }
        return m;
    };
    string out;
    while (q--) {
        int type, a, b;
        cin >> type >> a >> b;
        if (type == 1) {
            int i = n + pos[a];
            tree[i] = b;
            for (i >>= 1; i > 0; i >>= 1) tree[i] = max(tree[2 * i], tree[2 * i + 1]);
        } else {
            int m = 0;
            while (head[a] != head[b]) {
                if (depth[head[a]] < depth[head[b]]) swap(a, b);
                m = max(m, best(pos[head[a]], pos[a]));
                a = parent[head[a]];
            }
            if (depth[a] > depth[b]) swap(a, b);
            m = max(m, best(pos[a], pos[b]));
            out += to_string(m);
            out += ' ';
        }
    }
    if (!out.empty()) out.back() = '\n';
    cout << out;
}
