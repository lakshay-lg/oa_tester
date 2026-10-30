#include <bits/stdc++.h>
using namespace std;

int main() {
    const int MOD = 1000000007;
    int n;
    cin >> n;
    vector<int> ways(n + 1, 0);
    ways[0] = 1;  // the empty sequence of throws
    for (int s = 1; s <= n; s++)
        for (int d = 1; d <= 6 && d <= s; d++) {
            ways[s] += ways[s - d];
            if (ways[s] >= MOD) ways[s] -= MOD;
        }
    cout << ways[n] << "\n";
}
