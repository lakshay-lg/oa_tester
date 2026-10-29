long findMaximumProfit(vector<int> category, vector<int> price) {
    int n = category.size();

    // Cheapest item in each category opens that category.
    unordered_map<int, int> cheapest;
    cheapest.reserve(2 * n);
    long long totalPrice = 0;
    for (int i = 0; i < n; i++) {
        totalPrice += price[i];
        auto it = cheapest.find(category[i]);
        if (it == cheapest.end()) cheapest[category[i]] = price[i];
        else it->second = min(it->second, price[i]);
    }

    vector<long long> openers;
    long long openerSum = 0;
    for (auto& [cat, p] : cheapest) {
        openers.push_back(p);
        openerSum += p;
    }
    sort(openers.begin(), openers.end());

    long long k = openers.size(), profit = 0;
    for (long long j = 0; j < k; j++)
        profit += openers[j] * (j + 1);     // j-th opener sees j+1 categories

    profit += (totalPrice - openerSum) * k; // everyone else sees all k
    return profit;
}
