import sys
# Exact DP over split points: best[j][i] is the smallest possible largest sum when the first i elements form
# j non-empty parts.
data = sys.stdin.read().split()
n, k = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
pre = [0]
for v in x:
    pre.append(pre[-1] + v)
INF = float('inf')
best = [[INF] * (n + 1) for _ in range(k + 1)]
best[0][0] = 0
for j in range(1, k + 1):
    for i in range(j, n + 1):
        best[j][i] = min(max(best[j - 1][p], pre[i] - pre[p]) for p in range(j - 1, i))
print(best[k][n])
