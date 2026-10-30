#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b, c;
        cin >> a >> b >> c;
        adj[a].push_back({b, c});
    }
    vector<long long> dist(n + 1, LLONG_MAX);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    dist[1] = 0;
    pq.push({0, 1});
    while (!pq.empty()) {
        auto [d, v] = pq.top();
        pq.pop();
        if (d > dist[v]) continue;  // an outdated entry
        for (auto [u, c] : adj[v])
            if (d + c < dist[u]) {
                dist[u] = d + c;
                pq.push({dist[u], u});
            }
    }
    string out;
    for (int v = 1; v <= n; v++) {
        out += to_string(dist[v]);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
