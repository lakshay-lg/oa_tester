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
    int n, m;
    cin >> n >> m;
    int size = 1;
    while (size < n) size <<= 1;
    vector<Node> tree(2 * size, {0, 0, 0, 0});  // padding leaves hold 0, which changes no answer
    for (int i = 0; i < n; i++) {
        long long v;
        cin >> v;
        tree[size + i] = leaf(v);
    }
    for (int v = size - 1; v > 0; v--) tree[v] = join(tree[2 * v], tree[2 * v + 1]);
    while (m--) {
        int k;
        long long x;
        cin >> k >> x;
        int v = size + k - 1;
        tree[v] = leaf(x);
        for (v >>= 1; v > 0; v >>= 1) tree[v] = join(tree[2 * v], tree[2 * v + 1]);
        cout << tree[1].best << "\n";
    }
}
