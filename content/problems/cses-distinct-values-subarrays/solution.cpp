#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    map<int, int> last;
    int left = 0;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        auto it = last.find(x);
        if (it != last.end()) left = max(left, it->second + 1);
        last[x] = i;
        total += i - left + 1;
    }
    cout << total << "\n";
}
