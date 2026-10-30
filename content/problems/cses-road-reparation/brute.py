import sys
# Different method: Prim's algorithm on a cost matrix (fine for small n).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
INF = float('inf')
cost = [[INF] * (n + 1) for _ in range(n + 1)]
for i in range(m):
    a, b, c = map(int, data[2 + 3 * i:5 + 3 * i])
    cost[a][b] = cost[b][a] = min(cost[a][b], c)
inside = [False] * (n + 1)
best = [INF] * (n + 1)
best[1] = 0
total = 0
for _ in range(n):
    v = min((u for u in range(1, n + 1) if not inside[u]), key=lambda u: best[u])
    if best[v] == INF:
        print('IMPOSSIBLE')
        sys.exit()
    inside[v] = True
    total += best[v]
    for u in range(1, n + 1):
        if not inside[u] and cost[v][u] < best[u]:
            best[u] = cost[v][u]
print(total)
