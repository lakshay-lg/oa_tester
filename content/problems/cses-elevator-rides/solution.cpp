#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long x;
    cin >> n >> x;
    vector<long long> w(n);
    for (auto& v : w) cin >> v;
    // best[S] = (rides started, weight in the current ride) for the set S of people already taken up.
    vector<pair<int, long long>> best(1 << n, {n + 1, 0});
    best[0] = {1, 0};
    for (int S = 0; S < (1 << n); S++)
        for (int p = 0; p < n; p++) {
            if (S >> p & 1) continue;
            auto [rides, last] = best[S];
            pair<int, long long> next = last + w[p] <= x ? make_pair(rides, last + w[p]) : make_pair(rides + 1, w[p]);
            best[S | 1 << p] = min(best[S | 1 << p], next);
        }
    cout << best[(1 << n) - 1].first << "\n";
}
