#include <bits/stdc++.h>
using namespace std;

// Strongly connected components with iterative Kosaraju; comp[v] numbers them in topological order.
int kosaraju(int n, const vector<vector<int>>& g, const vector<vector<int>>& r, vector<int>& comp) {
    vector<int> order, next(n + 1, 0), stack;
    vector<char> seen(n + 1, 0);
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        seen[s] = 1;
        stack.assign(1, s);
        while (!stack.empty()) {
            int v = stack.back();
            if (next[v] < (int)g[v].size()) {
                int u = g[v][next[v]++];
                if (!seen[u]) {
                    seen[u] = 1;
                    stack.push_back(u);
                }
            } else {
                order.push_back(v);
                stack.pop_back();
            }
        }
    }
    comp.assign(n + 1, -1);
    int k = 0;
    for (int i = n - 1; i >= 0; i--) {
        int s = order[i];
        if (comp[s] != -1) continue;
        comp[s] = k;
        stack.assign(1, s);
        while (!stack.empty()) {
            int v = stack.back();
            stack.pop_back();
            for (int u : r[v])
                if (comp[u] == -1) {
                    comp[u] = k;
                    stack.push_back(u);
                }
        }
        k++;
    }
    return k;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n + 1), r(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        r[b].push_back(a);
    }
    vector<int> comp;
    int k = kosaraju(n, g, r, comp);
    string out = to_string(k) + "\n";
    for (int v = 1; v <= n; v++) {
        out += to_string(comp[v] + 1);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
