#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<string> g(n);
    for (auto& row : g) cin >> row;
    const int dr[] = {0, 0, -1, 1}, dc[] = {-1, 1, 0, 0};
    const char name[] = {'L', 'R', 'U', 'D'};
    int start = -1, goal = -1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] == 'A') start = i * m + j;
            if (g[i][j] == 'B') goal = i * m + j;
        }
    vector<signed char> how(n * m, -1);  // the move that first reached each square
    how[start] = 4;
    vector<int> queue = {start};
    for (size_t h = 0; h < queue.size() && how[goal] == -1; h++) {
        int r = queue[h] / m, c = queue[h] % m;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] == '#' || how[nr * m + nc] != -1) continue;
            how[nr * m + nc] = d;
            queue.push_back(nr * m + nc);
        }
    }
    if (how[goal] == -1) {
        cout << "NO\n";
        return 0;
    }
    string path;
    for (int cell = goal; cell != start;) {
        int d = how[cell];
        path += name[d];
        cell -= dr[d] * m + dc[d];  // step back to the square this move came from
    }
    reverse(path.begin(), path.end());
    cout << "YES\n" << path.size() << "\n" << path << "\n";
}
