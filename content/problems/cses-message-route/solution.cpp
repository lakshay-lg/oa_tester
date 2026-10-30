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
    vector<int> from(n + 1, 0), queue = {1};  // from[v]: the computer BFS reached v from (0: not reached)
    from[1] = 1;
    for (size_t h = 0; h < queue.size(); h++)
        for (int u : adj[queue[h]])
            if (!from[u]) {
                from[u] = queue[h];
                queue.push_back(u);
            }
    if (!from[n]) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    vector<int> route = {n};
    while (route.back() != 1) route.push_back(from[route.back()]);
    reverse(route.begin(), route.end());
    string out = to_string(route.size()) + "\n";
    for (size_t i = 0; i < route.size(); i++) {
        out += to_string(route[i]);
        out += i + 1 < route.size() ? ' ' : '\n';
    }
    cout << out;
}
