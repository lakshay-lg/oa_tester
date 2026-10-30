#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    // left: minimums of p_a - a (pizzerias at or before k); right: minimums of p_a + a (at or after k).
    vector<int> left(2 * n), right(2 * n);
    auto set = [&](int a, int price) {
        int v = n + a - 1;
        left[v] = price - a;
        right[v] = price + a;
        for (v >>= 1; v > 0; v >>= 1) {
            left[v] = min(left[2 * v], left[2 * v + 1]);
            right[v] = min(right[2 * v], right[2 * v + 1]);
        }
    };
    auto lowest = [&](const vector<int>& t, int a, int b) {
        int best = INT_MAX;
        for (int l = n + a - 1, r = n + b; l < r; l >>= 1, r >>= 1) {
            if (l & 1) best = min(best, t[l++]);
            if (r & 1) best = min(best, t[--r]);
        }
        return best;
    };
    for (int a = 1; a <= n; a++) {
        int price;
        cin >> price;
        left[n + a - 1] = price - a;
        right[n + a - 1] = price + a;
    }
    for (int v = n - 1; v > 0; v--) {
        left[v] = min(left[2 * v], left[2 * v + 1]);
        right[v] = min(right[2 * v], right[2 * v + 1]);
    }
    while (q--) {
        int type, k;
        cin >> type >> k;
        if (type == 1) {
            int x;
            cin >> x;
            set(k, x);
        } else {
            cout << min(lowest(left, 1, k) + k, lowest(right, k, n) - k) << "\n";
        }
    }
}
