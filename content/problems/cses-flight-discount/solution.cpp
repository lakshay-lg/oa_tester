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
    // dist[v][used]: cheapest price to reach v with the coupon unused (0) or used (1).
    vector<array<long long, 2>> dist(n + 1, {LLONG_MAX, LLONG_MAX});
    priority_queue<tuple<long long, int, int>, vector<tuple<long long, int, int>>, greater<>> pq;
    dist[1][0] = 0;
    pq.push({0, 1, 0});
    while (!pq.empty()) {
        auto [d, v, used] = pq.top();
        pq.pop();
        if (d > dist[v][used]) continue;
        for (auto [u, c] : adj[v]) {
            if (d + c < dist[u][used]) {
                dist[u][used] = d + c;
                pq.push({dist[u][used], u, used});
            }
            if (!used && d + c / 2 < dist[u][1]) {
                dist[u][1] = d + c / 2;
                pq.push({dist[u][1], u, 1});
            }
        }
    }
    cout << dist[n][1] << "\n";
}
