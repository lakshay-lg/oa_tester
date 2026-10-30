#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> salary(n + 1);
    vector<int> values;
    for (int i = 1; i <= n; i++) {
        cin >> salary[i];
        values.push_back(salary[i]);
    }
    vector<char> type(q);
    vector<int> u(q), w(q);
    for (int i = 0; i < q; i++) {
        cin >> type[i] >> u[i] >> w[i];
        if (type[i] == '!') values.push_back(w[i]);
    }
    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());
    int m = values.size();
    vector<int> tree(m + 1, 0);
    auto add = [&](int v, int d) {
        for (int i = lower_bound(values.begin(), values.end(), v) - values.begin() + 1; i <= m; i += i & -i) tree[i] += d;
    };
    auto prefix = [&](int i) {  // employees whose salary is among the first i values
        int s = 0;
        for (; i > 0; i -= i & -i) s += tree[i];
        return s;
    };
    for (int i = 1; i <= n; i++) add(salary[i], 1);
    for (int i = 0; i < q; i++) {
        if (type[i] == '!') {
            add(salary[u[i]], -1);
            salary[u[i]] = w[i];
            add(w[i], 1);
        } else {
            int hi = upper_bound(values.begin(), values.end(), w[i]) - values.begin();
            int lo = lower_bound(values.begin(), values.end(), u[i]) - values.begin();
            cout << prefix(hi) - prefix(lo) << "\n";
        }
    }
}
