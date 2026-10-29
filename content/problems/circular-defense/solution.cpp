#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> p(n), r(n);
    for (int i = 0; i < n; i++) cin >> p[i] >> r[i];   // power is not used

    // One tower whose arc wraps the whole circle is enough.
    for (int i = 0; i < n; i++)
        if (2 * r[i] + 1 >= n) { cout << 1 << "\n"; return 0; }

    // Unroll the circle onto a line with 5 copies; shift by n so nothing is negative.
    // Tower i in copy c covers [i - r + n + c*n, i + r + 1 + n + c*n)  (half-open).
    int M = 6 * n + 2;
    vector<int> far(M, 0);
    for (int c = 0; c < 5; c++)
        for (int i = 0; i < n; i++) {
            long long L = i - r[i] + n + 1LL * c * n;
            long long E = i + r[i] + 1 + n + 1LL * c * n;
            if (L < M) far[L] = max<long long>(far[L], min<long long>(E, M - 1));
        }
    // far[x] = furthest right end among intervals starting at or before x.
    for (int x = 1; x < M; x++) far[x] = max(far[x], far[x - 1]);
    for (int x = 0; x < M; x++) far[x] = max(far[x], min(x + 1, M - 1));

    // Binary lifting: up[k][x] = position after 2^k greedy jumps from frontier x.
    int LOG = 1;
    while ((1 << LOG) <= n + 1) LOG++;
    vector<vector<int>> up(LOG, vector<int>(M));
    up[0] = far;
    for (int k = 1; k < LOG; k++)
        for (int x = 0; x < M; x++) up[k][x] = up[k - 1][up[k - 1][x]];

    // Some tower is in every optimal answer: try each one as the first pick.
    int best = n;
    for (int i = 0; i < n; i++) {
        int L = i - r[i] + n;          // copy 0
        int E = i + r[i] + 1 + n;
        int target = L + n;            // must cover [E, L + n)
        int pos = E, used = 1;
        if (pos < target) {
            for (int k = LOG - 1; k >= 0; k--)
                if (up[k][pos] < target) { pos = up[k][pos]; used += 1 << k; }
            used += 1;                 // one more jump crosses the target
        }
        best = min(best, used);
    }
    cout << best << "\n";
    return 0;
}
