#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> a(n);
    for (auto& v : a) cin >> v;

    const long long NEG = -(1LL << 62);   // "no valid wave ends here"
    long long up1 = NEG, down = NEG, up2 = NEG, best = NEG;

    for (int i = 1; i < n; i++) {
        long long nUp1 = NEG, nDown = NEG, nUp2 = NEG;
        if (a[i - 1] < a[i]) {
            // phase 1: extend a rising run, or start fresh at i-1
            nUp1 = a[i] + max(a[i - 1], up1);
            // phase 3: first rise after a fall, or keep rising
            long long prev = max(down, up2);
            if (prev != NEG) nUp2 = a[i] + prev;
        } else if (a[i - 1] > a[i]) {
            // phase 2: first fall after a rise, or keep falling
            long long prev = max(up1, down);
            if (prev != NEG) nDown = a[i] + prev;
        }
        up1 = nUp1; down = nDown; up2 = nUp2;
        best = max(best, up2);
    }
    cout << best << "\n";
    return 0;
}
