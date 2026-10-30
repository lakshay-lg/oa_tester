#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> x(n + 1), tree(n + 1, 0);  // tree: Fenwick tree with 1 for every slot still in the list
    for (int i = 1; i <= n; i++) {
        cin >> x[i];
        tree[i] += 1;
        int parent = i + (i & -i);
        if (parent <= n) tree[parent] += tree[i];
    }
    int top = 1;
    while (top * 2 <= n) top *= 2;
    string out;
    for (int r = 0; r < n; r++) {
        int p;
        cin >> p;
        int pos = 0;  // the largest slot whose prefix count is below p
        for (int step = top; step > 0; step >>= 1)
            if (pos + step <= n && tree[pos + step] < p) {
                pos += step;
                p -= tree[pos];
            }
        int slot = pos + 1;
        out += to_string(x[slot]);
        out += r + 1 < n ? ' ' : '\n';
        for (int i = slot; i <= n; i += i & -i) tree[i]--;
    }
    cout << out;
}
