long findMinIncrease(vector<int> threadSize) {
    int n = threadSize.size();

    // Cost to make index i strictly greater than both neighbours.
    auto c = [&](int i) -> long long {
        long long need = max<long long>(threadSize[i - 1], threadSize[i + 1]) + 1;
        return max(0LL, need - threadSize[i]);
    };

    // n odd: peaks are forced at 1, 3, ..., n-2.
    if (n % 2 == 1) {
        long long total = 0;
        for (int i = 1; i <= n - 2; i += 2) total += c(i);
        return total;
    }

    // n even: m peaks in 2m slots, one widened gap somewhere.
    int m = (n - 2) / 2;
    vector<long long> pre(m + 1, 0), suf(m + 1, 0);
    for (int k = 1; k <= m; k++) pre[k] = pre[k - 1] + c(2 * k - 1); // 1,3,5,...
    for (int k = 1; k <= m; k++) suf[k] = suf[k - 1] + c(n - 2 * k); // n-2,n-4,...

    long long best = LLONG_MAX;
    for (int k = 0; k <= m; k++) best = min(best, pre[k] + suf[m - k]);
    return best;
}
