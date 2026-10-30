#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> sum, first, step;  // pending for the node: add first + step * (i - l) at position i

void apply(int v, int l, int r, long long f, long long d) {
    long long len = r - l + 1;
    sum[v] += f * len + d * (len * (len - 1) / 2);
    first[v] += f;
    step[v] += d;
}

void push(int v, int l, int m, int r) {
    if (first[v] || step[v]) {
        apply(2 * v, l, m, first[v], step[v]);
        apply(2 * v + 1, m + 1, r, first[v] + step[v] * (m + 1 - l), step[v]);
        first[v] = step[v] = 0;
    }
}

void build(int v, int l, int r, const vector<long long>& t) {
    if (l == r) {
        sum[v] = t[l];
        return;
    }
    int m = (l + r) / 2;
    build(2 * v, l, m, t);
    build(2 * v + 1, m + 1, r, t);
    sum[v] = sum[2 * v] + sum[2 * v + 1];
}

void update(int v, int l, int r, int a, int b) {
    if (b < l || r < a) return;
    if (a <= l && r <= b) {
        apply(v, l, r, l - a + 1, 1);
        return;
    }
    int m = (l + r) / 2;
    push(v, l, m, r);
    update(2 * v, l, m, a, b);
    update(2 * v + 1, m + 1, r, a, b);
    sum[v] = sum[2 * v] + sum[2 * v + 1];
}

long long query(int v, int l, int r, int a, int b) {
    if (b < l || r < a) return 0;
    if (a <= l && r <= b) return sum[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return query(2 * v, l, m, a, b) + query(2 * v + 1, m + 1, r, a, b);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> t(n + 1);
    for (int i = 1; i <= n; i++) cin >> t[i];
    sum.assign(4 * n, 0);
    first.assign(4 * n, 0);
    step.assign(4 * n, 0);
    build(1, 1, n, t);
    while (q--) {
        int type, a, b;
        cin >> type >> a >> b;
        if (type == 1) update(1, 1, n, a, b);
        else cout << query(1, 1, n, a, b) << "\n";
    }
}
