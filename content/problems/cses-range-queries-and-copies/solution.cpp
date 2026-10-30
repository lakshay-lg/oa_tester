#include <bits/stdc++.h>
using namespace std;

// Persistent segment tree: nodes are never changed, so versions can share them.
struct Node {
    int left, right;
    long long sum;
};
vector<Node> tree;

int build(int lo, int hi, const vector<long long>& t) {
    if (lo == hi) {
        tree.push_back({0, 0, t[lo]});
        return tree.size() - 1;
    }
    int m = (lo + hi) / 2;
    int a = build(lo, m, t), b = build(m + 1, hi, t);
    tree.push_back({a, b, tree[a].sum + tree[b].sum});
    return tree.size() - 1;
}

int assign(int v, int lo, int hi, int pos, long long x) {  // returns the root of the new version
    if (lo == hi) {
        tree.push_back({0, 0, x});
        return tree.size() - 1;
    }
    int m = (lo + hi) / 2;
    int a = tree[v].left, b = tree[v].right;
    if (pos <= m) a = assign(a, lo, m, pos, x);
    else b = assign(b, m + 1, hi, pos, x);
    tree.push_back({a, b, tree[a].sum + tree[b].sum});
    return tree.size() - 1;
}

long long rangeSum(int v, int lo, int hi, int a, int b) {
    if (a <= lo && hi <= b) return tree[v].sum;
    int m = (lo + hi) / 2;
    long long s = 0;
    if (a <= m) s += rangeSum(tree[v].left, lo, m, a, b);
    if (b > m) s += rangeSum(tree[v].right, m + 1, hi, a, b);
    return s;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> t(n + 1);
    for (int i = 1; i <= n; i++) cin >> t[i];
    tree.reserve(2 * n + (size_t)q * 20);
    vector<int> root = {-1, build(1, n, t)};  // root[k] for array k (1-based)
    while (q--) {
        int type, k;
        cin >> type >> k;
        if (type == 1) {
            int a;
            long long x;
            cin >> a >> x;
            root[k] = assign(root[k], 1, n, a, x);
        } else if (type == 2) {
            int a, b;
            cin >> a >> b;
            cout << rangeSum(root[k], 1, n, a, b) << "\n";
        } else {
            root.push_back(root[k]);
        }
    }
}
