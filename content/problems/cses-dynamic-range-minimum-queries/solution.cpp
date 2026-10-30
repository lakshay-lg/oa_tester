#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> tree(2 * n);  // leaves n .. 2n - 1; node i = min of nodes 2i and 2i + 1
    for (int i = 0; i < n; i++) cin >> tree[n + i];
    for (int i = n - 1; i > 0; i--) tree[i] = min(tree[2 * i], tree[2 * i + 1]);
    while (q--) {
        int type, a, b;
        cin >> type >> a >> b;
        if (type == 1) {
            int i = n + a - 1;
            tree[i] = b;
            for (i >>= 1; i > 0; i >>= 1) tree[i] = min(tree[2 * i], tree[2 * i + 1]);
        } else {
            int best = INT_MAX;
            for (int l = n + a - 1, r = n + b; l < r; l >>= 1, r >>= 1) {
                if (l & 1) best = min(best, tree[l++]);
                if (r & 1) best = min(best, tree[--r]);
            }
            cout << best << "\n";
        }
    }
}
