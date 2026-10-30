#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long x;
    cin >> n >> x;
    vector<long long> a(n);
    for (auto& v : a) cin >> v;
    unordered_map<long long, pair<int, int>> pairs;  // sum -> some pair (p, q) left of the current j
    pairs.reserve(n * (n - 1) / 2 + 1);
    for (int j = 0; j < n; j++) {
        for (int k = j + 1; k < n; k++) {
            auto it = pairs.find(x - a[j] - a[k]);
            if (it != pairs.end()) {
                cout << it->second.first + 1 << " " << it->second.second + 1 << " " << j + 1 << " " << k + 1 << "\n";
                return 0;
            }
        }
        for (int i = 0; i < j; i++) pairs.emplace(a[i] + a[j], make_pair(i, j));
    }
    cout << "IMPOSSIBLE\n";
}
