#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> x(n + 1), st;  // st: candidate positions, values increasing upwards
    string out;
    for (int i = 1; i <= n; i++) {
        cin >> x[i];
        while (!st.empty() && x[st.back()] >= x[i]) st.pop_back();
        out += to_string(st.empty() ? 0 : st.back());
        out += i < n ? ' ' : '\n';
        st.push_back(i);
    }
    cout << out;
}
