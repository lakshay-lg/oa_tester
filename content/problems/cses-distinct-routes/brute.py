import sys
from collections import deque
# Different method: Edmonds–Karp (shortest augmenting paths by BFS), then the same route extraction.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
to, cap = [], []
g = [[] for _ in range(n + 1)]
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    to += [b, a]
    cap += [1, 0]
    g[a].append(2 * i)
    g[b].append(2 * i + 1)
days = 0
while True:
    prev = {1: None}
    queue = deque([1])
    while queue and n not in prev:
        v = queue.popleft()
        for e in g[v]:
            if cap[e] > 0 and to[e] not in prev:
                prev[to[e]] = e
                queue.append(to[e])
    if n not in prev:
        break
    v = n
    while v != 1:
        e = prev[v]
        cap[e] -= 1
        cap[e ^ 1] += 1
        v = to[e ^ 1]
    days += 1
print(days)
for _ in range(days):
    route = [1]
    while route[-1] != n:
        e = next(e for e in g[route[-1]] if e % 2 == 0 and cap[e] == 0)
        cap[e] = 1
        route.append(to[e])
    print(len(route))
    print(' '.join(map(str, route)))
