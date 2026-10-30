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
    // Node 2x - 1: topping x is on; node 2x: topping x is off. The opposite of v is ((v - 1) ^ 1) + 1.
    auto opposite = [](int v) { return ((v - 1) ^ 1) + 1; };
    vector<vector<int>> g(2 * m + 1), r(2 * m + 1);
    for (int i = 0; i < n; i++) {
        char s1, s2;
        int x1, x2;
        cin >> s1 >> x1 >> s2 >> x2;
        int a = 2 * x1 - (s1 == '+'), b = 2 * x2 - (s2 == '+');
        g[opposite(a)].push_back(b);
        r[b].push_back(opposite(a));
        g[opposite(b)].push_back(a);
        r[a].push_back(opposite(b));
    }
    vector<int> comp;
    kosaraju(2 * m, g, r, comp);
    string out;
    for (int x = 1; x <= m; x++) {
        if (comp[2 * x - 1] == comp[2 * x]) {
            cout << "IMPOSSIBLE\n";
            return 0;
        }
        out += comp[2 * x - 1] > comp[2 * x] ? '+' : '-';
        out += x < m ? ' ' : '\n';
    }
    cout << out;
}
