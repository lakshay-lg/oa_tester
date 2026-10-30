#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        adj[a].push_back(b);
        adj[b].push_back(a);
    }
    vector<int> order = {1}, parent(n + 1, 0), size(n + 1, 1);
    for (size_t i = 0; i < order.size(); i++)
        for (int u : adj[order[i]])
            if (u != parent[order[i]]) {
                parent[u] = order[i];
                order.push_back(u);
            }
    for (int i = n - 1; i > 0; i--) size[parent[order[i]]] += size[order[i]];
    int v = 1;
    for (bool moved = true; moved;) {
        moved = false;
        for (int u : adj[v])
            if (u != parent[v] && size[u] > n / 2) {
                v = u;
                moved = true;
                break;
            }
    }
    cout << v << "\n";
}
