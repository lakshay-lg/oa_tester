import sys
# Different method: list every simple cycle (starting from its smallest node) and report a negative one
# (fine for small graphs).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
cheapest = {}
for i in range(m):
    a, b, c = map(int, data[2 + 3 * i:5 + 3 * i])
    if (a, b) not in cheapest or c < cheapest[(a, b)]:
        cheapest[(a, b)] = c
out = [[] for _ in range(n + 1)]
for (a, b), c in cheapest.items():
    out[a].append((b, c))

def search(start, v, path, total):
    for u, c in out[v]:
        if u == start and total + c < 0:
            return path + [start]
        if u > start and u not in path:
            found = search(start, u, path + [u], total + c)
            if found:
                return found
    return None

for s in range(1, n + 1):
    cyc = search(s, s, [s], 0)
    if cyc:
        print('YES')
        print(' '.join(map(str, cyc)))
        break
else:
    print('NO')
