import sys
# Exhaustive over orders, as a DP over the set of tasks already done (fine for n ≤ 10).
data = sys.stdin.read().split()
n = int(data[0])
a = [int(data[1 + 2 * i]) for i in range(n)]
d = [int(data[2 + 2 * i]) for i in range(n)]
NEG = float('-inf')
best = [NEG] * (1 << n)
best[0] = 0
for mask in range(1 << n):
    if best[mask] == NEG:
        continue
    now = sum(a[i] for i in range(n) if mask >> i & 1)
    for j in range(n):
        if not mask >> j & 1:
            nxt = mask | 1 << j
            best[nxt] = max(best[nxt], best[mask] + d[j] - (now + a[j]))
print(best[(1 << n) - 1])
