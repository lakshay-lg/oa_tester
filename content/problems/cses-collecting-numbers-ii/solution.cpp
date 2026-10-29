#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> arr, pos;

int brk(int v) { return v >= 2 && v <= n && pos[v] < pos[v - 1]; }  // pair (v - 1, v) needs a new round

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m;
    cin >> n >> m;
    arr.assign(n + 1, 0);
    pos.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) { cin >> arr[i]; pos[arr[i]] = i; }
    long long breaks = 0;
    for (int v = 2; v <= n; v++) breaks += brk(v);
    string out;
    for (int q = 0; q < m; q++) {
        int a, b;
        cin >> a >> b;
        int x = arr[a], y = arr[b];
        int cand[4] = {x, x + 1, y, y + 1};  // pair (v - 1, v) is identified by v
        sort(cand, cand + 4);
        int k = unique(cand, cand + 4) - cand;
        for (int i = 0; i < k; i++) breaks -= brk(cand[i]);
        swap(arr[a], arr[b]);
        pos[arr[a]] = a;
        pos[arr[b]] = b;
        for (int i = 0; i < k; i++) breaks += brk(cand[i]);
        out += to_string(breaks + 1) + "\n";
    }
    cout << out;
}
