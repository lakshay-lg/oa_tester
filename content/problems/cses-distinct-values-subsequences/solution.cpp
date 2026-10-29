#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long MOD = 1000000007;
    int n;
    cin >> n;
    vector<int> x(n);
    for (auto& v : x) cin >> v;
    sort(x.begin(), x.end());
    long long ways = 1;
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && x[j] == x[i]) j++;
        ways = ways * (j - i + 1) % MOD;  // skip the value or take one of its j - i copies
        i = j;
    }
    cout << (ways - 1 + MOD) % MOD << "\n";
}
