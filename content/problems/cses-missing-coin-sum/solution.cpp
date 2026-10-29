#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> x(n);
    for (auto& v : x) cin >> v;
    sort(x.begin(), x.end());
    long long s = 1;  // every sum below s is reachable
    for (long long c : x) {
        if (c > s) break;
        s += c;
    }
    cout << s << "\n";
}
