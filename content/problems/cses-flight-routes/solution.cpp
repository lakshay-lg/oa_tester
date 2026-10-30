#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, k;
    cin >> n >> m >> k;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b, c;
        cin >> a >> b >> c;
        adj[a].push_back({b, c});
    }
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    vector<int> popped(n + 1, 0);
    vector<long long> best;
    pq.push({0, 1});
    while (!pq.empty() && (int)best.size() < k) {
        auto [d, v] = pq.top();
        pq.pop();
        if (popped[v] == k) continue;  // already has its k cheapest routes
        popped[v]++;
        if (v == n) best.push_back(d);
        for (auto [u, c] : adj[v])
            if (popped[u] < k) pq.push({d + c, u});
    }
    for (int i = 0; i < k; i++) cout << best[i] << (i + 1 < k ? ' ' : '\n');
}
