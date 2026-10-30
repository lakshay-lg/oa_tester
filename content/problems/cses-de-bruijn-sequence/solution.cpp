#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (n == 1) {
        cout << "01\n";
        return 0;
    }
    int nodes = 1 << (n - 1);
    // Node v is an (n - 1)-bit string; its arc with bit b leads to the last n - 1 bits of v followed by b.
    vector<int> next(nodes, 0);
    vector<pair<int, int>> stack = {{0, -1}};  // (node, bit of the arc that led here)
    string bits;
    while (!stack.empty()) {
        auto [v, bit] = stack.back();
        if (next[v] < 2) {
            int b = next[v]++;
            stack.push_back({((v << 1) | b) & (nodes - 1), b});
        } else {
            if (bit >= 0) bits += char('0' + bit);
            stack.pop_back();
        }
    }
    reverse(bits.begin(), bits.end());
    cout << string(n - 1, '0') + bits << "\n";
}
