#include <bits/stdc++.h>
using namespace std;

struct Node {
    long long sum, pre;  // total of the range, largest prefix sum (at least 0, the empty prefix)
};

Node join(const Node& l, const Node& r) { return {l.sum + r.sum, max(l.pre, l.sum + r.pre)}; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    int size = 1;
    while (size < n) size <<= 1;
    vector<Node> tree(2 * size, {0, 0});
    for (int i = 0; i < n; i++) {
        long long v;
        cin >> v;
        tree[size + i] = {v, max(0LL, v)};
    }
    for (int v = size - 1; v > 0; v--) tree[v] = join(tree[2 * v], tree[2 * v + 1]);
    while (q--) {
        int type, a;
        long long b;
        cin >> type >> a >> b;
        if (type == 1) {
            int v = size + a - 1;
            tree[v] = {b, max(0LL, b)};
            for (v >>= 1; v > 0; v >>= 1) tree[v] = join(tree[2 * v], tree[2 * v + 1]);
        } else {
            Node left = {0, 0}, right = {0, 0};
            for (int l = size + a - 1, r = size + (int)b; l < r; l >>= 1, r >>= 1) {
                if (l & 1) left = join(left, tree[l++]);
                if (r & 1) right = join(tree[--r], right);
            }
            cout << join(left, right).pre << "\n";
        }
    }
}
