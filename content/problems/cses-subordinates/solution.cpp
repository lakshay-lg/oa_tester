#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> boss(n + 1, 0);
    vector<vector<int>> reports(n + 1);
    for (int i = 2; i <= n; i++) {
        cin >> boss[i];
        reports[boss[i]].push_back(i);
    }
    vector<int> order = {1};  // BFS order: every boss before their reports
    for (size_t i = 0; i < order.size(); i++)
        for (int c : reports[order[i]]) order.push_back(c);
    vector<int> size(n + 1, 1);
    for (int i = n - 1; i > 0; i--) size[boss[order[i]]] += size[order[i]];
    string out;
    for (int v = 1; v <= n; v++) {
        out += to_string(size[v] - 1);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
