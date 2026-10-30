#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> to(2 * m), cap(2 * m, 1);  // arc 2i: a -> b, arc 2i + 1: b -> a, both capacity 1
    vector<vector<int>> g(n + 1);
    vector<pair<int, int>> streets(m);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        streets[i] = {a, b};
        to[2 * i] = b;
        to[2 * i + 1] = a;
        g[a].push_back(2 * i);
        g[b].push_back(2 * i + 1);
    }
    vector<int> prev(n + 1);
    auto search = [&]() {  // BFS over arcs with capacity left; prev[v] = arc used to reach v
        fill(prev.begin(), prev.end(), -1);
        prev[1] = -2;
        vector<int> queue = {1};
        for (size_t h = 0; h < queue.size(); h++)
            for (int e : g[queue[h]])
                if (cap[e] > 0 && prev[to[e]] == -1) {
                    prev[to[e]] = e;
                    queue.push_back(to[e]);
                }
        return prev[n] != -1;
    };
    while (search())
        for (int v = n; v != 1; v = to[prev[v] ^ 1]) {
            cap[prev[v]]--;
            cap[prev[v] ^ 1]++;
        }
    // prev[v] != -1 now marks the crossings reachable from 1: one side of a minimum cut.
    string out;
    int k = 0;
    for (auto [a, b] : streets)
        if ((prev[a] != -1) != (prev[b] != -1)) {
            out += to_string(a) + " " + to_string(b) + "\n";
            k++;
        }
    cout << k << "\n" << out;
}
