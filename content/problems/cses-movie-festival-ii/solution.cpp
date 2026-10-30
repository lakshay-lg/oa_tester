#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<pair<int, int>> movie(n);  // end, start
    for (auto& [b, a] : movie) cin >> a >> b;
    sort(movie.begin(), movie.end());
    multiset<int> freeAt;  // when each member is free again
    for (int i = 0; i < k; i++) freeAt.insert(0);
    int watched = 0;
    for (auto& [b, a] : movie) {
        auto it = freeAt.upper_bound(a);
        if (it == freeAt.begin()) continue;  // nobody is free by time a
        freeAt.erase(prev(it));
        freeAt.insert(b);
        watched++;
    }
    cout << watched << "\n";
}
