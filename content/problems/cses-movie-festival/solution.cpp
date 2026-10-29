#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<int, int>> movies(n);  // (end, start)
    for (auto& [b, a] : movies) cin >> a >> b;
    sort(movies.begin(), movies.end());
    int count = 0, lastEnd = 0;
    for (auto& [b, a] : movies)
        if (a >= lastEnd) { count++; lastEnd = b; }
    cout << count << "\n";
}
