import sys
# Different method: Floyd–Warshall for maximum scores. A room v with best[v][v] > 0 lies on a positive cycle;
# if such a room is reachable from 1 and reaches n, the score is unbounded (fine for small n).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
NEG = None
best = [[NEG] * (n + 1) for _ in range(n + 1)]
for i in range(m):
    a, b, x = map(int, data[2 + 3 * i:5 + 3 * i])
    if best[a][b] is None or x > best[a][b]:
        best[a][b] = x
reach = [[False] * (n + 1) for _ in range(n + 1)]
for v in range(1, n + 1):
    reach[v][v] = True
    for u in range(1, n + 1):
        if best[v][u] is not None:
            reach[v][u] = True
for k in range(1, n + 1):
    for i in range(1, n + 1):
        if best[i][k] is None and not reach[i][k]:
            continue
        for j in range(1, n + 1):
            reach[i][j] = reach[i][j] or (reach[i][k] and reach[k][j])
            if best[i][k] is not None and best[k][j] is not None:
                s = best[i][k] + best[k][j]
                if best[i][j] is None or s > best[i][j]:
                    best[i][j] = s
unbounded = any(best[v][v] is not None and best[v][v] > 0 and reach[1][v] and reach[v][n] for v in range(1, n + 1))
print(-1 if unbounded else (0 if n == 1 else best[1][n]))
