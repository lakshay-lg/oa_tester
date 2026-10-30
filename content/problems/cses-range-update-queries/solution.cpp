#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> start(n + 1), tree(n + 1, 0);  // tree: Fenwick tree over the difference array
    for (int i = 1; i <= n; i++) cin >> start[i];
    auto add = [&](int i, long long d) {
        for (; i <= n; i += i & -i) tree[i] += d;
    };
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int a, b;
            long long u;
            cin >> a >> b >> u;
            add(a, u);
            add(b + 1, -u);
        } else {
            int k;
            cin >> k;
            long long value = start[k];
            for (int i = k; i > 0; i -= i & -i) value += tree[i];
            cout << value << "\n";
        }
    }
}
