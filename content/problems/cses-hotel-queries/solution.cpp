#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    int size = 1;
    while (size < n) size <<= 1;
    vector<int> best(2 * size, 0);  // best[v]: most free rooms in v's range; leaves size .. size + n - 1
    for (int i = 0; i < n; i++) cin >> best[size + i];
    for (int v = size - 1; v > 0; v--) best[v] = max(best[2 * v], best[2 * v + 1]);
    string out;
    for (int g = 0; g < m; g++) {
        int r;
        cin >> r;
        int hotel = 0;
        if (best[1] >= r) {
            int v = 1;
            while (v < size) v = best[2 * v] >= r ? 2 * v : 2 * v + 1;  // leftmost leaf with enough rooms
            hotel = v - size + 1;
            best[v] -= r;
            for (v >>= 1; v > 0; v >>= 1) best[v] = max(best[2 * v], best[2 * v + 1]);
        }
        out += to_string(hotel);
        out += g + 1 < m ? ' ' : '\n';
    }
    cout << out;
}
