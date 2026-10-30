#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<vector<int>> s(n + 1, vector<int>(n + 1, 0));  // s[y][x]: trees in rows 1..y, columns 1..x
    for (int y = 1; y <= n; y++) {
        string row;
        cin >> row;
        for (int x = 1; x <= n; x++) s[y][x] = s[y - 1][x] + s[y][x - 1] - s[y - 1][x - 1] + (row[x - 1] == '*');
    }
    while (q--) {
        int y1, x1, y2, x2;
        cin >> y1 >> x1 >> y2 >> x2;
        cout << s[y2][x2] - s[y1 - 1][x2] - s[y2][x1 - 1] + s[y1 - 1][x1 - 1] << "\n";
    }
}
