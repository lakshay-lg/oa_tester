#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> value(n + 1), tree(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> value[i];
        tree[i] += value[i];
        int parent = i + (i & -i);  // O(n) build: hand each finished cell to the cell above it
        if (parent <= n) tree[parent] += tree[i];
    }
    auto add = [&](int i, long long d) {
        for (; i <= n; i += i & -i) tree[i] += d;
    };
    auto prefix = [&](int i) {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += tree[i];
        return s;
    };
    while (q--) {
        int type, a;
        long long b;
        cin >> type >> a >> b;
        if (type == 1) {
            add(a, b - value[a]);
            value[a] = b;
        } else {
            cout << prefix(b) - prefix(a - 1) << "\n";
        }
    }
}
