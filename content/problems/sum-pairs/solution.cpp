long getNumberOfPairs(vector<int> arr, int lowerLimit, int upperLimit) {
    sort(arr.begin(), arr.end());
    long long count = 0;

    for (int v : arr) {
        // Partners w must satisfy lowerLimit - v <= w <= upperLimit - v.
        long long lo = (long long)lowerLimit - v;
        long long hi = (long long)upperLimit - v;
        auto L = lower_bound(arr.begin(), arr.end(), lo);
        auto R = upper_bound(arr.begin(), arr.end(), hi);
        if (R > L) count += R - L;   // includes v paired with itself
    }
    return count;
}
