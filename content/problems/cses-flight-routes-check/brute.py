import sys
# Different method: reachability between all pairs with a Floyd–Warshall closure (fine for small n).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
reach = [[i == j for j in range(n + 1)] for i in range(n + 1)]
for i in range(m):
    reach[int(data[2 + 2 * i])][int(data[3 + 2 * i])] = True
for k in range(1, n + 1):
    for i in range(1, n + 1):
        if reach[i][k]:
            for j in range(1, n + 1):
                if reach[k][j]:
                    reach[i][j] = True
bad = next(((a, b) for a in range(1, n + 1) for b in range(1, n + 1) if not reach[a][b]), None)
print('YES' if bad is None else f'NO\n{bad[0]} {bad[1]}')
