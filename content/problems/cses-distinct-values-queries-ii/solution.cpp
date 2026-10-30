#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> x(n + 1), type(q), u(q), w(q);
    vector<int> values;
    for (int i = 1; i <= n; i++) {
        cin >> x[i];
        values.push_back(x[i]);
    }
    for (int i = 0; i < q; i++) {
        cin >> type[i] >> u[i] >> w[i];
        if (type[i] == 1) values.push_back(w[i]);
    }
    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());
    auto id = [&](int v) { return int(lower_bound(values.begin(), values.end(), v) - values.begin()); };
    vector<set<int>> where(values.size());  // positions holding each value
    vector<int> tree(2 * n + 2);             // min segment tree over next[1..n], leaves n .. 2n - 1
    auto setNext = [&](int i, int to) {
        int v = n + i - 1;
        tree[v] = to;
        for (v >>= 1; v > 0; v >>= 1) tree[v] = min(tree[2 * v], tree[2 * v + 1]);
    };
    vector<int> later(values.size(), n + 1);
    for (int i = n; i >= 1; i--) {
        int v = id(x[i]);
        tree[n + i - 1] = later[v];
        later[v] = i;
        where[v].insert(i);
    }
    for (int v = n - 1; v > 0; v--) tree[v] = min(tree[2 * v], tree[2 * v + 1]);
    string out;
    for (int i = 0; i < q; i++) {
        if (type[i] == 1) {
            int k = u[i], from = id(x[k]), to = id(w[i]);
            if (from == to) continue;
            auto& old = where[from];
            auto it = old.find(k);
            int after = next(it) == old.end() ? n + 1 : *next(it);
            if (it != old.begin()) setNext(*prev(it), after);
            old.erase(it);
            auto& now = where[to];
            it = now.insert(k).first;
            setNext(k, next(it) == now.end() ? n + 1 : *next(it));
            if (it != now.begin()) setNext(*prev(it), k);
            x[k] = w[i];
        } else {
            int a = u[i], b = w[i], low = INT_MAX;
            for (int l = n + a - 1, r = n + b; l < r; l >>= 1, r >>= 1) {
                if (l & 1) low = min(low, tree[l++]);
                if (r & 1) low = min(low, tree[--r]);
            }
            out += low > b ? "YES\n" : "NO\n";
        }
    }
    cout << out;
}
