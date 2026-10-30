#include <bits/stdc++.h>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    vector<vector<int>> cuts(a + 1, vector<int>(b + 1, 0));
    for (int w = 1; w <= a; w++)
        for (int h = 1; h <= b; h++) {
            if (w == h) continue;  // already a square
            int best = INT_MAX;
            for (int i = 1; i <= w / 2; i++) best = min(best, cuts[i][h] + cuts[w - i][h]);
            for (int j = 1; j <= h / 2; j++) best = min(best, cuts[w][j] + cuts[w][h - j]);
            cuts[w][h] = best + 1;
        }
    cout << cuts[a][b] << "\n";
}
