#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> x(n);
    for (auto& v : x) cin >> v;
    // diff[l]: best (mover's score - other's score) on the segment of the current length starting at l.
    vector<long long> diff(x);
    for (int len = 2; len <= n; len++)
        for (int l = 0; l + len <= n; l++) {
            int r = l + len - 1;
            diff[l] = max(x[l] - diff[l + 1], x[r] - diff[l]);
        }
    long long total = accumulate(x.begin(), x.end(), 0LL);
    cout << (total + diff[0]) / 2 << "\n";
}
