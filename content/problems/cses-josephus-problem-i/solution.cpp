#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    queue<int> q;
    for (int i = 1; i <= n; i++) q.push(i);
    string out;
    while (!q.empty()) {
        q.push(q.front());  // skip one child
        q.pop();
        out += to_string(q.front());  // remove the next one
        out += q.size() > 1 ? ' ' : '\n';
        q.pop();
    }
    cout << out;
}
