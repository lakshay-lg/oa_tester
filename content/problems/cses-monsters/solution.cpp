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
    // Earliest time any monster can be on each square: one BFS from all monsters.
    vector<int> monster(n * m, INT_MAX), queue;
    int start = -1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] == 'M') {
                monster[i * m + j] = 0;
                queue.push_back(i * m + j);
            }
            if (g[i][j] == 'A') start = i * m + j;
        }
    for (size_t h = 0; h < queue.size(); h++) {
        int r = queue[h] / m, c = queue[h] % m;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] == '#' || monster[nr * m + nc] != INT_MAX) continue;
            monster[nr * m + nc] = monster[queue[h]] + 1;
            queue.push_back(nr * m + nc);
        }
    }
    // Your BFS: enter a square only strictly before any monster could be there.
    vector<int> dist(n * m, -1);
    vector<signed char> how(n * m, -1);
    dist[start] = 0;
    queue.assign(1, start);
    int exitCell = -1;
    for (size_t h = 0; h < queue.size(); h++) {
        int cell = queue[h], r = cell / m, c = cell % m;
        if (r == 0 || r == n - 1 || c == 0 || c == m - 1) {
            exitCell = cell;
            break;
        }
        for (int d = 0; d < 4; d++) {  // an inner square: all four neighbours exist
            int next = (r + dr[d]) * m + (c + dc[d]);
            if (g[r + dr[d]][c + dc[d]] == '#' || dist[next] != -1 || dist[cell] + 1 >= monster[next]) continue;
            dist[next] = dist[cell] + 1;
            how[next] = d;
            queue.push_back(next);
        }
    }
    if (exitCell < 0) {
        cout << "NO\n";
        return 0;
    }
    string path;
    for (int cell = exitCell; cell != start;) {
        int d = how[cell];
        path += name[d];
        cell -= dr[d] * m + dc[d];
    }
    reverse(path.begin(), path.end());
    cout << "YES\n" << path.size() << "\n" << path << "\n";
}
