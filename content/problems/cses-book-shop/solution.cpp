#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, x;
    cin >> n >> x;
    vector<int> h(n), s(n);
    for (auto& v : h) cin >> v;
    for (auto& v : s) cin >> v;
    vector<int> best(x + 1, 0);  // most pages within each budget
    for (int i = 0; i < n; i++)
        for (int c = x; c >= h[i]; c--)
            best[c] = max(best[c], best[c - h[i]] + s[i]);
    cout << best[x] << "\n";
}
