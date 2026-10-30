#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> h(n);
    for (auto& v : h) cin >> v;
    // L[i], R[i]: nearest positions with height >= h[i] (-1 and n when there is none).
    vector<int> L(n), R(n), st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && h[st.back()] < h[i]) st.pop_back();
        L[i] = st.empty() ? -1 : st.back();
        st.push_back(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && h[st.back()] < h[i]) st.pop_back();
        R[i] = st.empty() ? n : st.back();
        st.push_back(i);
    }
    // Bottom-up segment tree for range maximum over the best values found so far.
    int size = 1;
    while (size < n) size <<= 1;
    vector<int> tree(2 * size, 0);
    auto query = [&](int lo, int hi) {  // maximum over positions [lo, hi)
        int res = 0;
        for (lo += size, hi += size; lo < hi; lo >>= 1, hi >>= 1) {
            if (lo & 1) res = max(res, tree[lo++]);
            if (hi & 1) res = max(res, tree[--hi]);
        }
        return res;
    };
    vector<int> order(n);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return h[a] < h[b]; });
    int answer = 0;
    for (int i : order) {
        int best = 1 + query(L[i] + 1, R[i]);  // position i itself still holds 0
        answer = max(answer, best);
        for (int p = i + size; p > 0; p >>= 1) tree[p] = max(tree[p], best);
    }
    cout << answer << "\n";
}
