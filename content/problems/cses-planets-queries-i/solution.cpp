#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> jump(n + 1), next(n + 1);  // jump[v]: planet after 2^j teleports from v, for the current level j
    for (int v = 1; v <= n; v++) cin >> jump[v];
    vector<int> x(q), k(q);
    for (int i = 0; i < q; i++) cin >> x[i] >> k[i];
    // Answer all questions together, one bit of k at a time, so only one level of jumps is in memory.
    for (int j = 0; j < 30; j++) {
        for (int i = 0; i < q; i++)
            if (k[i] >> j & 1) x[i] = jump[x[i]];
        for (int v = 1; v <= n; v++) next[v] = jump[jump[v]];
        swap(jump, next);
    }
    string out;
    for (int i = 0; i < q; i++) {
        out += to_string(x[i]);
        out += '\n';
    }
    cout << out;
}
