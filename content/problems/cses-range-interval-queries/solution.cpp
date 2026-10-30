#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> x(n + 1);
    for (int i = 1; i <= n; i++) cin >> x[i];
    vector<int> sorted(x.begin() + 1, x.end());
    sort(sorted.begin(), sorted.end());
    auto below = [&](int v) { return int(lower_bound(sorted.begin(), sorted.end(), v) - sorted.begin()); };  // values < v
    auto upTo = [&](int v) { return int(upper_bound(sorted.begin(), sorted.end(), v) - sorted.begin()); };   // values <= v
    // Each question is evaluated at position b (sign +) and a - 1 (sign -): events in buckets by position.
    vector<int> lo(q), hi(q), answer(q, 0), head(n + 1, -1), nextEvent(2 * q), eventQuery(2 * q), eventSign(2 * q);
    int events = 0;
    auto attach = [&](int pos, int qi, int sign) {
        eventQuery[events] = qi;
        eventSign[events] = sign;
        nextEvent[events] = head[pos];
        head[pos] = events++;
    };
    for (int i = 0; i < q; i++) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        lo[i] = below(c);
        hi[i] = upTo(d);
        attach(b, i, 1);
        if (a > 1) attach(a - 1, i, -1);
    }
    vector<int> tree(n + 1, 0);  // Fenwick tree over value ranks
    auto prefix = [&](int r) {
        int s = 0;
        for (; r > 0; r -= r & -r) s += tree[r];
        return s;
    };
    for (int p = 1; p <= n; p++) {
        for (int r = below(x[p]) + 1; r <= n; r += r & -r) tree[r]++;
        for (int e = head[p]; e != -1; e = nextEvent[e]) {
            int qi = eventQuery[e];
            answer[qi] += eventSign[e] * (prefix(hi[qi]) - prefix(lo[qi]));
        }
    }
    string out;
    for (int i = 0; i < q; i++) {
        out += to_string(answer[i]);
        out += '\n';
    }
    cout << out;
}
