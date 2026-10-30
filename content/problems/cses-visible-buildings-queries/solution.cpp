#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> h(n + 1);
    for (int i = 1; i <= n; i++) cin >> h[i];
    int levels = 1;
    while ((1 << levels) <= n) levels++;
    // up[j][i]: the visible building 2^j steps after i (n + 1 when there is none).
    vector<vector<int>> up(levels, vector<int>(n + 2, n + 1));
    vector<int> stack;
    for (int i = n; i >= 1; i--) {
        while (!stack.empty() && h[stack.back()] <= h[i]) stack.pop_back();
        up[0][i] = stack.empty() ? n + 1 : stack.back();
        stack.push_back(i);
    }
    for (int j = 1; j < levels; j++)
        for (int i = 1; i <= n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
    while (q--) {
        int a, b;
        cin >> a >> b;
        int v = a, seen = 1;
        for (int j = levels - 1; j >= 0; j--)
            if (up[j][v] <= b) {
                v = up[j][v];
                seen += 1 << j;
            }
        cout << seen << "\n";
    }
}
