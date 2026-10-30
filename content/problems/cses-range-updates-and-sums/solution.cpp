#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> sum, assigned, added;  // pending for the children: assign (if hasAssign), then add
vector<char> hasAssign;

void assignNode(int v, int len, long long s) {
    sum[v] = s * len;
    assigned[v] = s;
    hasAssign[v] = 1;
    added[v] = 0;
}

void addNode(int v, int len, long long d) {
    sum[v] += d * len;
    if (hasAssign[v]) assigned[v] += d;
    else added[v] += d;
}

void push(int v, int l, int m, int r) {
    if (hasAssign[v]) {
        assignNode(2 * v, m - l + 1, assigned[v]);
        assignNode(2 * v + 1, r - m, assigned[v]);
        hasAssign[v] = 0;
    }
    if (added[v]) {
        addNode(2 * v, m - l + 1, added[v]);
        addNode(2 * v + 1, r - m, added[v]);
        added[v] = 0;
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

void update(int v, int l, int r, int a, int b, int type, long long x) {
    if (b < l || r < a) return;
    if (a <= l && r <= b) {
        if (type == 1) addNode(v, r - l + 1, x);
        else assignNode(v, r - l + 1, x);
        return;
    }
    int m = (l + r) / 2;
    push(v, l, m, r);
    update(2 * v, l, m, a, b, type, x);
    update(2 * v + 1, m + 1, r, a, b, type, x);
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
    assigned.assign(4 * n, 0);
    added.assign(4 * n, 0);
    hasAssign.assign(4 * n, 0);
    build(1, 1, n, t);
    while (q--) {
        int type, a, b;
        cin >> type >> a >> b;
        if (type == 3) {
            cout << query(1, 1, n, a, b) << "\n";
        } else {
            long long x;
            cin >> x;
            update(1, 1, n, a, b, type, x);
        }
    }
}
