#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long sum = 0, longest = 0;
    for (int i = 0; i < n; i++) {
        long long t;
        cin >> t;
        sum += t;
        longest = max(longest, t);
    }
    cout << max(sum, 2 * longest) << "\n";
}
