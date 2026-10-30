#include <bits/stdc++.h>
using namespace std;

int n, k1, k2;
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

// Pairs i < j of the BFS order (distances non-decreasing) with depth sum in [k1, k2].
long long pairsInRange() {
    auto atMost = [&](long long x) {
        long long count = 0;
        int i = 0, j = (int)order.size() - 1;
        while (i < j) {
            if (depth[order[i]] + depth[order[j]] <= x) {
                count += j - i;
                i++;
            } else {
                j--;
            }
        }
        return count;
    };
    return atMost(k2) - atMost(k1 - 1);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n >> k1 >> k2;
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
    long long paths = 0;
    vector<int> roots = {1};
    while (!roots.empty()) {
        int c = centroid(roots.back());
        roots.pop_back();
        explore(c, 0, 0);  // the whole component, distances from c
        paths += pairsInRange();
        removed[c] = 1;
        for (int u : adj[c]) {
            if (removed[u]) continue;
            explore(u, c, 1);  // one part: pairs inside it do not pass through c
            paths -= pairsInRange();
            roots.push_back(u);
        }
    }
    cout << paths << "\n";
}
