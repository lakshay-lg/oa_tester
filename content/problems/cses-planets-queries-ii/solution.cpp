#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    const int LOG = 18;
    vector<vector<int>> up(LOG, vector<int>(n + 1));
    for (int v = 1; v <= n; v++) cin >> up[0][v];
    for (int j = 1; j < LOG; j++)
        for (int v = 1; v <= n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
    const vector<int>& t = up[0];
    // Walk from every unvisited planet; state 1 = on the current walk, 2 = done.
    vector<int> state(n + 1, 0), comp(n + 1, 0), pos(n + 1, 0), depth(n + 1, 0), entry(n + 1, 0), cycleLen, walk;
    vector<char> onCycle(n + 1, 0);
    for (int s = 1; s <= n; s++) {
        if (state[s]) continue;
        walk.clear();
        int v = s;
        while (!state[v]) {
            state[v] = 1;
            walk.push_back(v);
            v = t[v];
        }
        if (state[v] == 1) {  // the walk closed a new cycle at v
            int id = cycleLen.size(), len = 0, x = v;
            do {
                onCycle[x] = 1;
                comp[x] = id;
                pos[x] = len++;
                entry[x] = x;
                x = t[x];
            } while (x != v);
            cycleLen.push_back(len);
        }
        for (int i = (int)walk.size() - 1; i >= 0; i--) {  // tree planets, closest to the cycle first
            int x = walk[i];
            state[x] = 2;
            if (onCycle[x]) continue;
            depth[x] = depth[t[x]] + 1;
            entry[x] = entry[t[x]];
            comp[x] = comp[t[x]];
        }
    }
    auto jump = [&](int v, int k) {
        for (int j = 0; j < LOG; j++)
            if (k >> j & 1) v = up[j][v];
        return v;
    };
    string out;
    for (int i = 0; i < q; i++) {
        int a, b;
        cin >> a >> b;
        int ans = -1;
        if (comp[a] == comp[b]) {
            if (onCycle[b]) {
                int len = cycleLen[comp[b]];
                ans = depth[a] + ((pos[b] - pos[entry[a]]) % len + len) % len;
            } else if (depth[a] >= depth[b] && jump(a, depth[a] - depth[b]) == b) {
                ans = depth[a] - depth[b];
            }
        }
        out += to_string(ans);
        out += '\n';
    }
    cout << out;
}
