#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<int, int>> task(n);  // duration, deadline
    for (auto& [a, d] : task) cin >> a >> d;
    sort(task.begin(), task.end());  // shortest first
    long long now = 0, reward = 0;
    for (auto& [a, d] : task) {
        now += a;
        reward += d - now;
    }
    cout << reward << "\n";
}
