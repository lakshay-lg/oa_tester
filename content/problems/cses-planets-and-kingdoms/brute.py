import sys
# Different method: all-pairs reachability; two planets share a kingdom when each reaches the other
# (fine for small n).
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
label = [0] * (n + 1)
count = 0
for v in range(1, n + 1):
    if not label[v]:
        count += 1
        for u in range(v, n + 1):
            if reach[v][u] and reach[u][v]:
                label[u] = count
print(count)
print(' '.join(map(str, label[1:])))
