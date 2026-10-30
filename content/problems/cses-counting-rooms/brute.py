import sys
# Different method: union-find over neighbouring floor squares, then count the distinct roots.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
g = data[2:2 + n]
parent = list(range(n * m))

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

for i in range(n):
    for j in range(m):
        if g[i][j] != '.':
            continue
        if i + 1 < n and g[i + 1][j] == '.':
            parent[find(i * m + j)] = find((i + 1) * m + j)
        if j + 1 < m and g[i][j + 1] == '.':
            parent[find(i * m + j)] = find(i * m + j + 1)
print(len({find(i * m + j) for i in range(n) for j in range(m) if g[i][j] == '.'}))
