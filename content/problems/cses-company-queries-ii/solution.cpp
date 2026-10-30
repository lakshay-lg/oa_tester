#include <bits/stdc++.h>
using namespace std;

const int LEVELS = 18;  // 2^18 > 2·10^5
vector<int> up;          // up[v * LEVELS + j]: 2^j levels above v (the root is its own parent)
vector<int> depth;

// Fill the table in an order where every parent comes before its children.
void buildLifting(const vector<int>& parent, const vector<int>& order) {
    int n = parent.size() - 1;
    up.assign((size_t)(n + 1) * LEVELS, 1);
    for (int v : order) {
        int* row = &up[(size_t)v * LEVELS];
        row[0] = parent[v] ? parent[v] : 1;
        for (int j = 1; j < LEVELS; j++) row[j] = up[(size_t)row[j - 1] * LEVELS + j - 1];
    }
}

int lca(int a, int b) {
    if (depth[a] < depth[b]) swap(a, b);
    for (int j = LEVELS - 1; j >= 0; j--)
        if (depth[a] - (1 << j) >= depth[b]) a = up[(size_t)a * LEVELS + j];
    if (a == b) return a;
    for (int j = LEVELS - 1; j >= 0; j--)
        if (up[(size_t)a * LEVELS + j] != up[(size_t)b * LEVELS + j]) {
            a = up[(size_t)a * LEVELS + j];
            b = up[(size_t)b * LEVELS + j];
        }
    return up[(size_t)a * LEVELS];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> parent(n + 1, 0), order(n);
    depth.assign(n + 1, 0);
    for (int v = 2; v <= n; v++) {
        cin >> parent[v];
        depth[v] = depth[parent[v]] + 1;
    }
    iota(order.begin(), order.end(), 1);  // bosses have smaller numbers, so 1 … n puts parents first
    buildLifting(parent, order);
    while (q--) {
        int a, b;
        cin >> a >> b;
        cout << lca(a, b) << "\n";
    }
}
