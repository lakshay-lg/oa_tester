#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    multiset<int> tops;
    for (int i = 0; i < n; i++) {
        int k;
        cin >> k;
        auto it = tops.upper_bound(k);  // smallest top strictly larger than k
        if (it != tops.end()) tops.erase(it);
        tops.insert(k);
    }
    cout << tops.size() << "\n";
}
