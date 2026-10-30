#include <bits/stdc++.h>
using namespace std;

vector<int> parent;

int find(int x) {
    while (parent[x] != x) x = parent[x] = parent[parent[x]];
    return x;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    parent.resize(n + 1);
    iota(parent.begin(), parent.end(), 0);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        parent[find(a)] = find(b);
    }
    vector<int> reps;  // one city per component
    for (int v = 1; v <= n; v++)
        if (find(v) == v) reps.push_back(v);
    string out = to_string(reps.size() - 1) + "\n";
    for (size_t i = 1; i < reps.size(); i++) out += to_string(reps[i - 1]) + " " + to_string(reps[i]) + "\n";
    cout << out;
}
