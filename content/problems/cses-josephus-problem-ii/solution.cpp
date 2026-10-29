#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> bit;

void add(int i, int d) { for (; i <= n; i += i & -i) bit[i] += d; }

// Smallest position whose prefix count reaches j (1-based j).
int kth(int j) {
    int pos = 0, step = 1;
    while (step * 2 <= n) step *= 2;
    for (; step; step >>= 1)
        if (pos + step <= n && bit[pos + step] < j) { pos += step; j -= bit[pos]; }
    return pos + 1;
}

int main() {
    long long k;
    cin >> n >> k;
    bit.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) add(i, 1);
    string out;
    long long p = 0;
    for (int r = n; r >= 1; r--) {
        p = (p + k) % r;
        int child = kth(p + 1);
        add(child, -1);
        out += to_string(child);
        out += r > 1 ? ' ' : '\n';
        if (r > 1) p %= (r - 1);
    }
    cout << out;
}
