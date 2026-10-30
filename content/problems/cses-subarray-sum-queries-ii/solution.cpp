#include <bits/stdc++.h>
using namespace std;

struct Node {
    long long sum, pre, suf, best;  // total, best prefix, best suffix, best subarray (all at least 0)
};

Node leaf(long long v) {
    long long m = max(0LL, v);
    return {v, m, m, m};
}

Node join(const Node& l, const Node& r) {
    return {l.sum + r.sum, max(l.pre, l.sum + r.pre), max(r.suf, r.sum + l.suf), max({l.best, r.best, l.suf + r.pre})};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    int size = 1;
    while (size < n) size <<= 1;
    vector<Node> tree(2 * size, {0, 0, 0, 0});
    for (int i = 0; i < n; i++) {
        long long v;
        cin >> v;
        tree[size + i] = leaf(v);
    }
    for (int v = size - 1; v > 0; v--) tree[v] = join(tree[2 * v], tree[2 * v + 1]);
    while (q--) {
        int a, b;
        cin >> a >> b;
        Node left = {0, 0, 0, 0}, right = {0, 0, 0, 0};
        for (int l = size + a - 1, r = size + b; l < r; l >>= 1, r >>= 1) {
            if (l & 1) left = join(left, tree[l++]);
            if (r & 1) right = join(tree[--r], right);
        }
        cout << join(left, right).best << "\n";
    }
}
