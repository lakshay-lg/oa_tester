import sys
import heapq
# Different method: Dijkstra from the first city of every question.
data = sys.stdin.read().split()
n, m, q = int(data[0]), int(data[1]), int(data[2])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b, c = map(int, data[3 + 3 * i:6 + 3 * i])
    adj[a].append((b, c))
    adj[b].append((a, c))
out = []
base = 3 + 3 * m
for i in range(q):
    a, b = int(data[base + 2 * i]), int(data[base + 2 * i + 1])
    dist = {a: 0}
    pq = [(0, a)]
    while pq:
        d, v = heapq.heappop(pq)
        if d > dist[v]:
            continue
        for u, c in adj[v]:
            if d + c < dist.get(u, float('inf')):
                dist[u] = d + c
                heapq.heappush(pq, (d + c, u))
    out.append(str(dist.get(b, -1)))
print('\n'.join(out))
