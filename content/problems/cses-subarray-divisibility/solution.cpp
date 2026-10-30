#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> cnt(n, 0);  // prefix sums by remainder modulo n
    cnt[0] = 1;  // the empty prefix
    long long r = 0;
    for (int i = 0; i < n; i++) {
        long long a;
        cin >> a;
        r = ((r + a) % n + n) % n;
        cnt[r]++;
    }
    long long total = 0;
    for (long long c : cnt) total += c * (c - 1) / 2;
    cout << total << "\n";
}
