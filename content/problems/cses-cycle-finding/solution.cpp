#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<array<long long, 3>> e(m);
    for (auto& [a, b, c] : e) cin >> a >> b >> c;
    vector<long long> dist(n + 1, 0);  // as if a new source reached every node with length 0
    vector<int> from(n + 1, 0);
    int last = 0;  // a node improved in the latest round
    for (int round = 1; round <= n; round++) {
        last = 0;
        for (auto& [a, b, c] : e)
            if (dist[a] + c < dist[b]) {
                dist[b] = dist[a] + c;
                from[b] = a;
                last = b;
            }
        if (!last) break;
    }
    if (!last) {
        cout << "NO\n";
        return 0;
    }
    for (int i = 0; i < n; i++) last = from[last];  // now surely on the cycle
    vector<int> cycle = {last};
    for (int v = from[last]; v != last; v = from[v]) cycle.push_back(v);
    cycle.push_back(last);
    reverse(cycle.begin(), cycle.end());
    cout << "YES\n";
    for (size_t i = 0; i < cycle.size(); i++) cout << cycle[i] << (i + 1 < cycle.size() ? ' ' : '\n');
}
