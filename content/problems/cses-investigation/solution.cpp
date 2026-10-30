#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1000000007;
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b, c;
        cin >> a >> b >> c;
        adj[a].push_back({b, c});
    }
    vector<long long> dist(n + 1, LLONG_MAX);
    vector<int> cnt(n + 1, 0), fewest(n + 1, 0), most(n + 1, 0);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    dist[1] = 0;
    cnt[1] = 1;
    pq.push({0, 1});
    while (!pq.empty()) {
        auto [d, v] = pq.top();
        pq.pop();
        if (d > dist[v]) continue;
        for (auto [u, c] : adj[v]) {
            if (d + c < dist[u]) {
                dist[u] = d + c;
                cnt[u] = cnt[v];
                fewest[u] = fewest[v] + 1;
                most[u] = most[v] + 1;
                pq.push({dist[u], u});
            } else if (d + c == dist[u]) {
                cnt[u] = (cnt[u] + cnt[v]) % MOD;
                fewest[u] = min(fewest[u], fewest[v] + 1);
                most[u] = max(most[u], most[v] + 1);
            }
        }
    }
    cout << dist[n] << " " << cnt[n] << " " << fewest[n] << " " << most[n] << "\n";
}
