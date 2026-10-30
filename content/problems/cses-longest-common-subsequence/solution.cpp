#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> a(n + 1), b(m + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    for (int j = 1; j <= m; j++) cin >> b[j];
    vector<vector<int>> L(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            L[i][j] = a[i] == b[j] ? L[i - 1][j - 1] + 1 : max(L[i - 1][j], L[i][j - 1]);
    vector<int> seq;
    for (int i = n, j = m; i > 0 && j > 0;) {
        if (a[i] == b[j]) { seq.push_back(a[i]); i--; j--; }
        else if (L[i - 1][j] >= L[i][j - 1]) i--;
        else j--;
    }
    reverse(seq.begin(), seq.end());
    cout << seq.size() << "\n";
    for (size_t k = 0; k < seq.size(); k++) cout << seq[k] << (k + 1 < seq.size() ? " " : "");
    cout << "\n";
}
