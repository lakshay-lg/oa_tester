#include <bits/stdc++.h>
using namespace std;

vector<int> parent, sz;

int find(int x) {
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> roads(m);  // cost, a, b
    for (auto& [c, a, b] : roads) cin >> a >> b >> c;
    sort(roads.begin(), roads.end());
    parent.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(parent.begin(), parent.end(), 0);
    long long total = 0;
    int repaired = 0;
    for (auto& [c, a, b] : roads) {
        int x = find(a), y = find(b);
        if (x == y) continue;
        if (sz[x] < sz[y]) swap(x, y);
        parent[y] = x;
        sz[x] += sz[y];
        total += c;
        repaired++;
    }
    if (repaired == n - 1) cout << total << "\n";
    else cout << "IMPOSSIBLE\n";
}
