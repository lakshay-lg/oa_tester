#include <bits/stdc++.h>
using namespace std;

struct Arc {
    int to;
    long long cap;
};
vector<Arc> arcs;
vector<vector<int>> g;
vector<int> level, nextArc;

void addArc(int a, int b, long long c) {
    g[a].push_back(arcs.size());
    arcs.push_back({b, c});
    g[b].push_back(arcs.size());
    arcs.push_back({a, 0});
}

long long push(int v, int t, long long f) {
    if (v == t) return f;
    for (int& i = nextArc[v]; i < (int)g[v].size(); i++) {
        Arc& e = arcs[g[v][i]];
        if (e.cap > 0 && level[e.to] == level[v] + 1)
            if (long long d = push(e.to, t, min(f, e.cap))) {
                e.cap -= d;
                arcs[g[v][i] ^ 1].cap += d;
                return d;
            }
    }
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    g.resize(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        long long c;
        cin >> a >> b >> c;
        addArc(a, b, c);
    }
    if (n == 1) {  // the server is the downloader; no test uses n = 1
        cout << 0 << "\n";
        return 0;
    }
    long long flow = 0;
    for (;;) {
        level.assign(n + 1, -1);
        level[1] = 0;
        vector<int> queue = {1};
        for (size_t h = 0; h < queue.size(); h++)
            for (int id : g[queue[h]])
                if (arcs[id].cap > 0 && level[arcs[id].to] < 0) {
                    level[arcs[id].to] = level[queue[h]] + 1;
                    queue.push_back(arcs[id].to);
                }
        if (level[n] < 0) break;
        nextArc.assign(n + 1, 0);
        while (long long f = push(1, n, LLONG_MAX)) flow += f;
    }
    cout << flow << "\n";
}
