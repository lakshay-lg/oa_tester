#include <bits/stdc++.h>
using namespace std;

int main() {
    const int MOD = 1000000007;
    int n;
    cin >> n;
    long long total = 1LL * n * (n + 1) / 2;
    if (total % 2) {
        cout << 0 << "\n";
        return 0;
    }
    int half = total / 2;
    vector<int> ways(half + 1, 0);
    ways[0] = 1;
    for (int k = 1; k < n; k++)  // leaving out n fixes which set it belongs to
        for (int s = half; s >= k; s--) {
            ways[s] += ways[s - k];
            if (ways[s] >= MOD) ways[s] -= MOD;
        }
    cout << ways[half] << "\n";
}
