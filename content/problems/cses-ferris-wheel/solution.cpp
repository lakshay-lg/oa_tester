#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long x;
    cin >> n >> x;
    vector<long long> p(n);
    for (auto& v : p) cin >> v;
    sort(p.begin(), p.end());
    int lo = 0, hi = n - 1, gondolas = 0;
    while (lo <= hi) {
        if (lo < hi && p[lo] + p[hi] <= x) lo++;
        hi--;
        gondolas++;
    }
    cout << gondolas << "\n";
}
