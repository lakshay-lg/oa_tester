#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> x(n);
    for (auto& v : x) cin >> v;
    vector<int> vals(x);
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (auto& v : x) v = int(lower_bound(vals.begin(), vals.end(), v) - vals.begin());
    vector<int> cnt(vals.size(), 0);
    int distinct = 0, left = 0;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        if (cnt[x[i]]++ == 0) distinct++;
        while (distinct > k)
            if (--cnt[x[left++]] == 0) distinct--;
        total += i - left + 1;
    }
    cout << total << "\n";
}
