#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    const int w = n + 1;
    vector<string> map(n + 1);
    vector<int> t(w * w, 0);  // 2D Fenwick tree, t[i * w + j]
    for (int i = 1; i <= n; i++) {
        cin >> map[i];
        map[i] = " " + map[i];
        for (int j = 1; j <= n; j++) t[i * w + j] = map[i][j] == '*';
    }
    for (int i = 1; i <= n; i++)  // O(n^2) build: push each cell to its parent along the row ...
        for (int j = 1; j <= n; j++)
            if (j + (j & -j) <= n) t[i * w + j + (j & -j)] += t[i * w + j];
    for (int i = 1; i <= n; i++)  // ... then each row to its parent row
        if (i + (i & -i) <= n)
            for (int j = 1; j <= n; j++) t[(i + (i & -i)) * w + j] += t[i * w + j];
    auto count = [&](int y, int x) {
        int s = 0;
        for (int i = y; i > 0; i -= i & -i)
            for (int j = x; j > 0; j -= j & -j) s += t[i * w + j];
        return s;
    };
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int y, x;
            cin >> y >> x;
            int d = map[y][x] == '*' ? -1 : 1;
            map[y][x] = d > 0 ? '*' : '.';
            for (int i = y; i <= n; i += i & -i)
                for (int j = x; j <= n; j += j & -j) t[i * w + j] += d;
        } else {
            int y1, x1, y2, x2;
            cin >> y1 >> x1 >> y2 >> x2;
            cout << count(y2, x2) - count(y1 - 1, x2) - count(y2, x1 - 1) + count(y1 - 1, x1 - 1) << "\n";
        }
    }
}
