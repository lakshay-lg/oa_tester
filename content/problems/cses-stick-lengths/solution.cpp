#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> p(n);
    for (auto& v : p) cin >> v;
    nth_element(p.begin(), p.begin() + n / 2, p.end());
    long long med = p[n / 2], cost = 0;
    for (long long v : p) cost += llabs(v - med);
    cout << cost << "\n";
}
