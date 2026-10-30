import sys
from collections import deque
# Different method: BFS from computer n, then walk forward from 1, always to a neighbour one step closer to n.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[a].append(b)
    adj[b].append(a)
dist = [-1] * (n + 1)
dist[n] = 0
queue = deque([n])
while queue:
    v = queue.popleft()
    for u in adj[v]:
        if dist[u] < 0:
            dist[u] = dist[v] + 1
            queue.append(u)
if dist[1] < 0:
    print('IMPOSSIBLE')
else:
    route = [1]
    while route[-1] != n:
        route.append(next(u for u in adj[route[-1]] if dist[u] == dist[route[-1]] - 1))
    print(len(route))
    print(' '.join(map(str, route)))
