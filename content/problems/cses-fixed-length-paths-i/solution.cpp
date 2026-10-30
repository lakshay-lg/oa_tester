#include <bits/stdc++.h>
using namespace std;

int n, k;
vector<vector<int>> adj;
vector<char> removed;
vector<int> parent, subtree, order, depth;

// BFS over the component of `root` (ignoring removed nodes); fills order, parent and depth from `root`.
void explore(int root, int from, int startDepth) {
    order.assign(1, root);
    parent[root] = from;
    depth[root] = startDepth;
    for (size_t i = 0; i < order.size(); i++) {
        int v = order[i];
        for (int u : adj[v])
            if (u != parent[v] && !removed[u]) {
                parent[u] = v;
                depth[u] = depth[v] + 1;
                order.push_back(u);
            }
    }
}

int centroid(int root) {
    explore(root, 0, 0);
    int total = order.size();
    for (int i = total - 1; i >= 0; i--) {
        int v = order[i];
        subtree[v] = 1;
        for (int u : adj[v])
            if (u != parent[v] && !removed[u]) subtree[v] += subtree[u];
    }
    for (int v : order) {
        int largest = total - subtree[v];
        for (int u : adj[v])
            if (u != parent[v] && !removed[u]) largest = max(largest, subtree[u]);
        if (largest <= total / 2) return v;
    }
    return root;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n >> k;
    adj.resize(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        adj[b].push_back(a);
    }
    removed.assign(n + 1, 0);
    parent.assign(n + 1, 0);
    subtree.assign(n + 1, 0);
    depth.assign(n + 1, 0);
    vector<long long> cnt(n + 1, 0);  // cnt[d]: processed nodes at distance d from the current centroid
    long long paths = 0;
    vector<int> roots = {1};
    while (!roots.empty()) {
        int c = centroid(roots.back());
        roots.pop_back();
        removed[c] = 1;
        cnt[0] = 1;
        int deepest = 0;
        for (int u : adj[c]) {
            if (removed[u]) continue;
            explore(u, c, 1);
            for (int v : order)
                if (depth[v] <= k && k - depth[v] <= deepest) paths += cnt[k - depth[v]];
            for (int v : order)
                if (depth[v] <= k) {
                    cnt[depth[v]]++;
                    deepest = max(deepest, depth[v]);
                }
            roots.push_back(u);
        }
        fill(cnt.begin(), cnt.begin() + deepest + 1, 0);
    }
    cout << paths << "\n";
}
