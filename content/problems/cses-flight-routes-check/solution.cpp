#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> fwd(n + 1), rev(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        fwd[a].push_back(b);
        rev[b].push_back(a);
    }
    auto missed = [&](const vector<vector<int>>& g) {  // a city the search from 1 does not reach, or 0
        vector<char> seen(n + 1, 0);
        vector<int> stack = {1};
        seen[1] = 1;
        while (!stack.empty()) {
            int v = stack.back();
            stack.pop_back();
            for (int u : g[v])
                if (!seen[u]) {
                    seen[u] = 1;
                    stack.push_back(u);
                }
        }
        for (int v = 1; v <= n; v++)
            if (!seen[v]) return v;
        return 0;
    };
    if (int v = missed(fwd)) cout << "NO\n1 " << v << "\n";
    else if (int u = missed(rev)) cout << "NO\n" << u << " 1\n";
    else cout << "YES\n";
}
