#include <bits/stdc++.h>
using namespace std;

int board[8][8];
const int dr[8] = {2, 1, -1, -2, -2, -1, 1, 2}, dc[8] = {1, 2, 2, 1, -1, -2, -2, -1};

bool free_(int r, int c) { return r >= 0 && r < 8 && c >= 0 && c < 8 && !board[r][c]; }

int exits(int r, int c) {
    int k = 0;
    for (int d = 0; d < 8; d++) k += free_(r + dr[d], c + dc[d]);
    return k;
}

bool tour(int r, int c, int step) {
    board[r][c] = step;
    if (step == 64) return true;
    vector<pair<int, int>> moves;  // (onward exits, direction): Warnsdorff order
    for (int d = 0; d < 8; d++)
        if (free_(r + dr[d], c + dc[d])) moves.push_back({exits(r + dr[d], c + dc[d]), d});
    sort(moves.begin(), moves.end());
    for (auto [e, d] : moves)
        if (tour(r + dr[d], c + dc[d], step + 1)) return true;
    board[r][c] = 0;
    return false;
}

int main() {
    int x, y;
    cin >> x >> y;
    tour(y - 1, x - 1, 1);
    for (int r = 0; r < 8; r++)
        for (int c = 0; c < 8; c++) cout << board[r][c] << (c < 7 ? ' ' : '\n');
}
