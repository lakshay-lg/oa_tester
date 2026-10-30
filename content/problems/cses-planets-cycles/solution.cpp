#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> t(n + 1);
    for (int v = 1; v <= n; v++) cin >> t[v];
    vector<int> state(n + 1, 0), answer(n + 1, 0), walk;  // state 1: on the current walk, 2: done
    for (int s = 1; s <= n; s++) {
        if (state[s]) continue;
        walk.clear();
        int v = s;
        while (!state[v]) {
            state[v] = 1;
            walk.push_back(v);
            v = t[v];
        }
        if (state[v] == 1) {  // a new cycle through v: every planet on it repeats after one lap
            int len = 1;
            for (int x = t[v]; x != v; x = t[x]) len++;
            int x = v;
            do {
                answer[x] = len;
                state[x] = 2;
                x = t[x];
            } while (x != v);
        }
        for (int i = (int)walk.size() - 1; i >= 0; i--) {
            int x = walk[i];
            if (state[x] == 2) continue;  // on the cycle just found
            state[x] = 2;
            answer[x] = answer[t[x]] + 1;
        }
    }
    string out;
    for (int v = 1; v <= n; v++) {
        out += to_string(answer[v]);
        out += v < n ? ' ' : '\n';
    }
    cout << out;
}
