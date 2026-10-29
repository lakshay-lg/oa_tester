def getMinCost(pods, cost):
    # Exact min-cost assignment of microservices to distinct final values (subset DP over slots).
    # No optimal answer needs a value above max(pods) + n - 1.
    n = len(pods)
    slots = range(min(pods), max(pods) + n)
    INF = float("inf")
    dp = [INF] * (1 << n)
    dp[0] = 0
    for s in slots:
        nxt = dp[:]
        for mask in range(1 << n):
            if dp[mask] == INF:
                continue
            for i in range(n):
                if not mask >> i & 1 and pods[i] <= s:
                    m2 = mask | 1 << i
                    c = dp[mask] + cost[i] * (s - pods[i])
                    if c < nxt[m2]:
                        nxt[m2] = c
        dp = nxt
    return dp[(1 << n) - 1]
