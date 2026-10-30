#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long MOD = 1000000007;
    int t;
    cin >> t;
    vector<int> q(t);
    for (auto& n : q) cin >> n;
    int top = *max_element(q.begin(), q.end());
    // split[i]: the top layer has two separate blocks; wide[i]: one block spans both columns.
    vector<long long> split(top + 1), wide(top + 1);
    split[1] = wide[1] = 1;
    for (int i = 1; i < top; i++) {
        split[i + 1] = (4 * split[i] + wide[i]) % MOD;
        wide[i + 1] = (split[i] + 2 * wide[i]) % MOD;
    }
    for (int n : q) cout << (split[n] + wide[n]) % MOD << "\n";
}
