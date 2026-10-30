#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> x(n);
    for (auto& v : x) cin >> v;
    int total = accumulate(x.begin(), x.end(), 0);
    vector<char> can(total + 1, 0);
    can[0] = 1;
    for (int v : x)
        for (int s = total; s >= v; s--)
            if (can[s - v]) can[s] = 1;
    vector<int> sums;
    for (int s = 1; s <= total; s++)
        if (can[s]) sums.push_back(s);
    string out = to_string(sums.size()) + "\n";
    for (size_t i = 0; i < sums.size(); i++) {
        out += to_string(sums[i]);
        out += i + 1 < sums.size() ? ' ' : '\n';
    }
    cout << out;
}
