import sys
# Different method: relax distances over the whole grid until nothing changes, then walk back from B through
# neighbours whose distance is one less (fine for small grids).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
g = data[2:2 + n]
INF = float('inf')
dist = [[INF] * m for _ in range(n)]
for i in range(n):
    for j in range(m):
        if g[i][j] == 'A':
            si, sj = i, j
        if g[i][j] == 'B':
            ti, tj = i, j
dist[si][sj] = 0
moves = [(0, -1, 'L'), (0, 1, 'R'), (-1, 0, 'U'), (1, 0, 'D')]
changed = True
while changed:
    changed = False
    for i in range(n):
        for j in range(m):
            if g[i][j] == '#' or dist[i][j] == INF:
                continue
            for di, dj, _ in moves:
                a, b = i + di, j + dj
                if 0 <= a < n and 0 <= b < m and g[a][b] != '#' and dist[i][j] + 1 < dist[a][b]:
                    dist[a][b] = dist[i][j] + 1
                    changed = True
if dist[ti][tj] == INF:
    print('NO')
else:
    path = []
    i, j = ti, tj
    while (i, j) != (si, sj):
        for di, dj, ch in moves:
            a, b = i - di, j - dj
            if 0 <= a < n and 0 <= b < m and g[a][b] != '#' and dist[a][b] == dist[i][j] - 1:
                path.append(ch)
                i, j = a, b
                break
    print('YES')
    print(len(path))
    print(''.join(reversed(path)))
