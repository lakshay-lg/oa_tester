#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<string> g(n);
    for (auto& row : g) cin >> row;
    const int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    vector<int> queue(n * m);
    int rooms = 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] != '.') continue;
            rooms++;
            int head = 0, tail = 0;
            g[i][j] = '#';  // visited squares become walls
            queue[tail++] = i * m + j;
            while (head < tail) {
                int r = queue[head] / m, c = queue[head] % m;
                head++;
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < m && g[nr][nc] == '.') {
                        g[nr][nc] = '#';
                        queue[tail++] = nr * m + nc;
                    }
                }
            }
        }
    cout << rooms << "\n";
}
