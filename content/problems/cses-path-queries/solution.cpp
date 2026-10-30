#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> value(n + 1);
    for (int v = 1; v <= n; v++) cin >> value[v];
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        adj[b].push_back(a);
    }
    // Iterative preorder: tin[v] = position (1-based), size[v] = subtree size.
    vector<int> tin(n + 1), size(n + 1, 1), parent(n + 1, 0), order, stack = {1};
    while (!stack.empty()) {
        int v = stack.back();
        stack.pop_back();
        tin[v] = order.size() + 1;
        order.push_back(v);
        for (int u : adj[v])
            if (u != parent[v]) {
                parent[u] = v;
                stack.push_back(u);
            }
    }
    for (int i = n - 1; i > 0; i--) size[parent[order[i]]] += size[order[i]];
    vector<long long> tree(n + 2, 0);  // Fenwick tree over a difference array of preorder positions
    auto add = [&](int i, long long d) {
        for (; i <= n; i += i & -i) tree[i] += d;
    };
    auto addBlock = [&](int v, long long d) {
        add(tin[v], d);
        add(tin[v] + size[v], -d);
    };
    for (int v = 1; v <= n; v++) addBlock(v, value[v]);
    while (q--) {
        int type, s;
        cin >> type >> s;
        if (type == 1) {
            long long x;
            cin >> x;
            addBlock(s, x - value[s]);
            value[s] = x;
        } else {
            long long sum = 0;
            for (int i = tin[s]; i > 0; i -= i & -i) sum += tree[i];
            cout << sum << "\n";
        }
    }
}
