#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> out(n + 1);
    vector<int> in(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        out[a].push_back(b);
        in[b]++;
    }
    bool ok = (int)out[1].size() - in[1] == 1 && in[n] - (int)out[n].size() == 1;
    for (int v = 2; v < n; v++)
        if ((int)out[v].size() != in[v]) ok = false;
    vector<int> route;
    if (ok) {
        vector<int> next(n + 1, 0), stack = {1};
        while (!stack.empty()) {
            int v = stack.back();
            if (next[v] < (int)out[v].size()) stack.push_back(out[v][next[v]++]);
            else {
                route.push_back(v);
                stack.pop_back();
            }
        }
        reverse(route.begin(), route.end());
    }
    if (!ok || (int)route.size() != m + 1) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    string s;
    for (int i = 0; i <= m; i++) {
        s += to_string(route[i]);
        s += i < m ? ' ' : '\n';
    }
    cout << s;
}
