#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> color(n + 1);
    for (int v = 1; v <= n; v++) cin >> color[v];
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        adj[b].push_back(a);
    }
    // Iterative preorder: order[p - 1] is the node at position p, size[v] its subtree size.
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
    vector<int> values(color.begin() + 1, color.end());
    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());
    // The subtree of v is the block tin[v] .. tin[v] + size[v] - 1; bucket the blocks by their right end.
    vector<int> head(n + 1, -1), nextBlock(n + 1);
    for (int v = 1; v <= n; v++) {
        int end = tin[v] + size[v] - 1;
        nextBlock[v] = head[end];
        head[end] = v;
    }
    vector<int> tree(n + 1, 0), last(values.size(), 0), answer(n + 1);
    auto add = [&](int i, int d) {
        for (; i <= n; i += i & -i) tree[i] += d;
    };
    auto prefix = [&](int i) {
        int s = 0;
        for (; i > 0; i -= i & -i) s += tree[i];
        return s;
    };
    for (int p = 1; p <= n; p++) {
        int c = lower_bound(values.begin(), values.end(), color[order[p - 1]]) - values.begin();
        if (last[c]) add(last[c], -1);
        add(p, 1);
        last[c] = p;
        for (int v = head[p]; v != -1; v = nextBlock[v]) answer[v] = prefix(p) - prefix(tin[v] - 1);
    }
    string out;
    for (int v = 1; v <= n; v++) {
        out += to_string(answer[v]);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
