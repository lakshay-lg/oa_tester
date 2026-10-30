#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> x(n);
    for (auto& v : x) cin >> v;
    // Fewest parts with every part sum at most S (S is at least the largest element).
    auto parts = [&](long long S) {
        int used = 1;
        long long cur = 0;
        for (long long v : x) {
            if (cur + v > S) { used++; cur = 0; }
            cur += v;
        }
        return used;
    };
    long long lo = *max_element(x.begin(), x.end()), hi = accumulate(x.begin(), x.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (parts(mid) <= k) hi = mid; else lo = mid + 1;
    }
    cout << lo << "\n";
}
