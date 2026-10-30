#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> x(n + 1);
    for (int i = 1; i <= n; i++) cin >> x[i];
    vector<int> values(x.begin() + 1, x.end());
    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());
    vector<int> start(q), head(n + 1, -1), nextQuery(q), answer(q);
    for (int i = 0; i < q; i++) {
        int b;
        cin >> start[i] >> b;
        nextQuery[i] = head[b];  // questions bucketed by their right end
        head[b] = i;
    }
    vector<int> tree(n + 1, 0), last(values.size(), 0);  // last[v]: latest position of value v so far
    auto add = [&](int i, int d) {
        for (; i <= n; i += i & -i) tree[i] += d;
    };
    auto prefix = [&](int i) {
        int s = 0;
        for (; i > 0; i -= i & -i) s += tree[i];
        return s;
    };
    for (int p = 1; p <= n; p++) {
        int v = lower_bound(values.begin(), values.end(), x[p]) - values.begin();
        if (last[v]) add(last[v], -1);
        add(p, 1);
        last[v] = p;
        for (int i = head[p]; i != -1; i = nextQuery[i]) answer[i] = prefix(p) - prefix(start[i] - 1);
    }
    string out;
    for (int i = 0; i < q; i++) {
        out += to_string(answer[i]);
        out += '\n';
    }
    cout << out;
}
