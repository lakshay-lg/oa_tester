#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k;
    if (!(cin >> k)) return 0;
    vector<int> nums;
    int x;
    while (cin >> x) nums.push_back(x);   // no n given: read to end of input

    int n = nums.size();
    vector<long long> seen(n + 2, 0);     // seen[c] = prefixes with c odds
    seen[0] = 1;
    int odds = 0;
    long long ans = 0;
    for (int v : nums) {
        odds += v & 1;
        if (odds >= k) ans += seen[odds - k];
        seen[odds]++;
    }
    cout << ans << "\n";
    return 0;
}
