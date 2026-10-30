#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, a, b;
    cin >> n >> a >> b;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    deque<int> dq;  // allowed start indices, with increasing P
    long long best = LLONG_MIN;
    for (int i = a; i <= n; i++) {
        int j = i - a;  // start index that just became allowed
        while (!dq.empty() && P[dq.back()] >= P[j]) dq.pop_back();
        dq.push_back(j);
        while (dq.front() < i - b) dq.pop_front();
        best = max(best, P[i] - P[dq.front()]);
    }
    cout << best << "\n";
}
