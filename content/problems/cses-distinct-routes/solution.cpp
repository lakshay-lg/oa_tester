#include <bits/stdc++.h>
using namespace std;

int n, m;
vector<int> to, cap;  // arc 2i: teleporter i (capacity 1); arc 2i + 1: its reverse (capacity 0)
vector<vector<int>> g;
vector<int> seen;
int stamp = 0;

bool augment(int v) {
    if (v == n) return true;
    seen[v] = stamp;
    for (int e : g[v])
        if (cap[e] > 0 && seen[to[e]] != stamp && augment(to[e])) {
            cap[e]--;
            cap[e ^ 1]++;
            return true;
        }
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n >> m;
    to.resize(2 * m);
    cap.assign(2 * m, 0);
    g.resize(n + 1);
    seen.assign(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        to[2 * i] = b;
        cap[2 * i] = 1;
        to[2 * i + 1] = a;
        g[a].push_back(2 * i);
        g[b].push_back(2 * i + 1);
    }
    int days = 0;
    while (++stamp, augment(1)) days++;
    // Follow teleporters carrying flow (original arcs with no capacity left) from 1 to n, once per day.
    vector<int> next(n + 1, 0);
    string out = to_string(days) + "\n";
    for (int d = 0; d < days; d++) {
        vector<int> route = {1};
        while (route.back() != n) {
            int v = route.back();
            while (true) {
                int e = g[v][next[v]++];
                if (e % 2 == 0 && cap[e] == 0) {
                    cap[e] = 1;  // mark as used by a printed route
                    route.push_back(to[e]);
                    break;
                }
            }
        }
        out += to_string(route.size()) + "\n";
        for (size_t i = 0; i < route.size(); i++) {
            out += to_string(route[i]);
            out += i + 1 < route.size() ? ' ' : '\n';
        }
    }
    cout << out;
}
