#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long t;
    cin >> n >> t;
    vector<long long> k(n);
    for (auto& v : k) cin >> v;
    // Can the machines make t products within T seconds?
    auto enough = [&](long long T) {
        long long made = 0;
        for (long long v : k) {
            made += T / v;
            if (made >= t) return true;  // stop early: the full sum can overflow
        }
        return false;
    };
    long long lo = 1, hi = *min_element(k.begin(), k.end()) * t;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (enough(mid)) hi = mid; else lo = mid + 1;
    }
    cout << lo << "\n";
}
