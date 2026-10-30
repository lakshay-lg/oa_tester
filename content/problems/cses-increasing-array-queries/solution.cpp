#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> x(n + 2, 0), prefix(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> x[i];
        prefix[i] = prefix[i - 1] + x[i];
    }
    int levels = 1;
    while ((1 << levels) <= n) levels++;
    // From i, 2^j steps of the running-maximum staircase lead to up[j][i] and cover cost[j][i] in total.
    vector<vector<int>> up(levels, vector<int>(n + 2, n + 1));
    vector<vector<long long>> cost(levels, vector<long long>(n + 2, 0));
    vector<int> stack;
    for (int i = n; i >= 1; i--) {
        while (!stack.empty() && x[stack.back()] <= x[i]) stack.pop_back();
        up[0][i] = stack.empty() ? n + 1 : stack.back();
        cost[0][i] = x[i] * (up[0][i] - i);
        stack.push_back(i);
    }
    for (int j = 1; j < levels; j++)
        for (int i = 1; i <= n; i++) {
            int mid = up[j - 1][i];
            up[j][i] = up[j - 1][mid];
            cost[j][i] = cost[j - 1][i] + cost[j - 1][mid];
        }
    while (q--) {
        int a, b;
        cin >> a >> b;
        int v = a;
        long long raised = 0;  // sum of the running maxima over a .. b
        for (int j = levels - 1; j >= 0; j--)
            if (up[j][v] <= b + 1) {
                raised += cost[j][v];
                v = up[j][v];
            }
        if (v <= b) raised += x[v] * (b - v + 1);
        cout << raised - (prefix[b] - prefix[a - 1]) << "\n";
    }
}
