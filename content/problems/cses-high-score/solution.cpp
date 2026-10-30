#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<array<long long, 3>> e(m);
    vector<vector<int>> out(n + 1), in(n + 1);
    for (auto& [a, b, x] : e) {
        cin >> a >> b >> x;
        out[a].push_back(b);
        in[b].push_back(a);
    }
    auto reach = [&](int s, const vector<vector<int>>& g) {  // rooms reachable from s along g
        vector<char> seen(n + 1, 0);
        vector<int> stack = {s};
        seen[s] = 1;
        while (!stack.empty()) {
            int v = stack.back();
            stack.pop_back();
            for (int u : g[v])
                if (!seen[u]) {
                    seen[u] = 1;
                    stack.push_back(u);
                }
        }
        return seen;
    };
    vector<char> fromStart = reach(1, out), toEnd = reach(n, in);
    const long long NEG = LLONG_MIN / 4;
    vector<long long> best(n + 1, NEG);
    best[1] = 0;
    for (int round = 1; round <= n; round++) {
        bool changed = false;
        for (auto& [a, b, x] : e)
            if (best[a] != NEG && best[a] + x > best[b]) {
                best[b] = best[a] + x;
                changed = true;
                // Still improving in round n: b lies on or after a positive cycle.
                if (round == n && fromStart[b] && toEnd[b]) {
                    cout << -1 << "\n";
                    return 0;
                }
            }
        if (!changed) break;
    }
    cout << best[n] << "\n";
}
