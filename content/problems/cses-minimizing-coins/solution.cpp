#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, x;
    cin >> n >> x;
    vector<int> c(n);
    for (auto& v : c) cin >> v;
    const int INF = INT_MAX / 2;
    vector<int> best(x + 1, INF);
    best[0] = 0;
    for (int s = 1; s <= x; s++)
        for (int v : c)
            if (v <= s && best[s - v] + 1 < best[s]) best[s] = best[s - v] + 1;
    cout << (best[x] >= INF ? -1 : best[x]) << "\n";
}
