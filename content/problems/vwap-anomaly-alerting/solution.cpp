typedef unsigned __int128 u128;

// queries[k] = {L, R, Kmin, Kmax}, 0-based inclusive.
vector<int> vwapAlerts(const vector<int>& price,
                       const vector<int>& quantity,
                       const vector<vector<int>>& queries) {
    int n = price.size();
    vector<long long> preQ(n + 1, 0);
    vector<u128> prePQ(n + 1, 0);
    for (int t = 0; t < n; t++) {
        preQ[t + 1]  = preQ[t] + quantity[t];
        prePQ[t + 1] = prePQ[t] + (u128)price[t] * quantity[t];
    }

    vector<int> answers;
    for (const auto& q : queries) {
        int L = q[0], R = q[1], kmin = q[2], kmax = q[3];
        u128 A = prePQ[R + 1] - prePQ[L];   // main VWAP = A / B
        u128 B = preQ[R + 1] - preQ[L];

        // |Spq/Sq - A/B| <= A/(20B)  <=>  20*|B*Spq - A*Sq| <= A*Sq
        auto defective = [&](int i, int j) {
            u128 spq = prePQ[j + 1] - prePQ[i];
            u128 sq  = preQ[j + 1] - preQ[i];
            u128 X = B * spq, Y = A * sq;
            u128 diff = X > Y ? X - Y : Y - X;
            return diff * 20 <= Y;
        };

        int alerts = 0;
        long long pending = LLONG_MAX;   // earliest unhit right end
        for (int i = L; i <= R; i++) {
            if (i > pending) {           // must place an alert at pending
                alerts++;
                pending = LLONG_MAX;
            }
            int lo = i + kmin - 1, hi = min(R, i + kmax - 1);
            for (int j = lo; j <= hi && j < pending; j++) {
                if (defective(i, j)) { pending = j; break; }  // shortest only
            }
        }
        if (pending != LLONG_MAX) alerts++;
        answers.push_back(alerts);
    }
    return answers;
}
