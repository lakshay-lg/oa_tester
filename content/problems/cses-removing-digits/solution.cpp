#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> steps(n + 1, 0);
    for (int v = 1; v <= n; v++) {
        steps[v] = INT_MAX;
        for (int t = v; t > 0; t /= 10) {
            int d = t % 10;
            if (d > 0) steps[v] = min(steps[v], steps[v - d] + 1);
        }
    }
    cout << steps[n] << "\n";
}
