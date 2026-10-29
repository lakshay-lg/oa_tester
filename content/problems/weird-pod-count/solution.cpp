long getMinCost(vector<int> pods, vector<int> cost) {
    int n = pods.size();
    vector<pair<long long, long long>> a(n);       // (pods, cost)
    for (int i = 0; i < n; i++) a[i] = {pods[i], cost[i]};
    sort(a.begin(), a.end());

    priority_queue<long long> waiting;             // costs at value cur
    long long waitingSum = 0, ans = 0, cur = 0;
    int i = 0;

    while (i < n || !waiting.empty()) {
        // Nothing climbing: jump straight to the next pod value.
        if (waiting.empty()) cur = a[i].first;

        // Everyone that starts at cur joins the queue.
        while (i < n && a[i].first == cur) {
            waiting.push(a[i].second);
            waitingSum += a[i].second;
            i++;
        }

        // Most expensive one settles here for free.
        waitingSum -= waiting.top();
        waiting.pop();

        // The rest each move up by one, paying their own cost.
        ans += waitingSum;
        cur++;
    }
    return ans;
}
