#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    map<int, int> last;
    int left = 0, best = 0;
    for (int i = 0; i < n; i++) {
        int k;
        cin >> k;
        auto it = last.find(k);
        if (it != last.end() && it->second >= left) left = it->second + 1;
        last[k] = i;
        best = max(best, i - left + 1);
    }
    cout << best << "\n";
}
