#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int T = 1000000;
    int n, q;
    cin >> n >> q;
    vector<int> start(n), end(n + 1, INT_MAX);  // end[n]: sentinel "no movie"
    vector<int> first(T + 2, n);                // first[t]: the movie starting at or after t that ends first
    for (int i = 0; i < n; i++) {
        cin >> start[i] >> end[i];
        if (end[i] < end[first[start[i]]]) first[start[i]] = i;
    }
    for (int t = T - 1; t >= 1; t--)
        if (end[first[t + 1]] < end[first[t]]) first[t] = first[t + 1];
    int levels = 1;
    while ((1 << levels) <= n) levels++;
    vector<vector<int>> up(levels, vector<int>(n + 1, n));  // the movie after 2^j greedy picks
    for (int i = 0; i < n; i++) up[0][i] = first[end[i]];
    for (int j = 1; j < levels; j++)
        for (int i = 0; i < n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
    while (q--) {
        int a, b;
        cin >> a >> b;
        int m = first[a], watched = 0;
        if (end[m] <= b) {
            watched = 1;
            for (int j = levels - 1; j >= 0; j--)
                if (end[up[j][m]] <= b) {
                    m = up[j][m];
                    watched += 1 << j;
                }
        }
        cout << watched << "\n";
    }
}
