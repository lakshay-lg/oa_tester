#include <bits/stdc++.h>
using namespace std;

// Valid numbers (no two equal adjacent digits) in [0, N].
long long countUpTo(long long N) {
    if (N < 0) return 0;
    if (N == 0) return 1;
    string d = to_string(N);
    int L = d.size();
    vector<long long> pw(L + 1, 1);  // pw[k] = 9^k
    for (int k = 1; k <= L; k++) pw[k] = pw[k - 1] * 9;
    long long total = 1;                         // the number 0
    for (int k = 1; k < L; k++) total += pw[k];  // every length shorter than N
    for (int i = 0; i < L; i++) {
        int cur = d[i] - '0', prev = i ? d[i - 1] - '0' : -1;
        for (int x = (i == 0 ? 1 : 0); x < cur; x++)
            if (x != prev) total += pw[L - 1 - i];
        if (cur == prev) return total;  // N's own prefix already repeats a digit
    }
    return total + 1;  // N itself
}

int main() {
    long long a, b;
    cin >> a >> b;
    cout << countUpTo(b) - countUpTo(a - 1) << "\n";
}
