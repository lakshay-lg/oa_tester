#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    multiset<int> prices;
    for (int i = 0; i < n; i++) { int h; cin >> h; prices.insert(h); }
    string out;
    for (int i = 0; i < m; i++) {
        int t;
        cin >> t;
        auto it = prices.upper_bound(t);
        if (it == prices.begin()) { out += "-1\n"; continue; }
        --it;
        out += to_string(*it) + "\n";
        prices.erase(it);
    }
    cout << out;
}
