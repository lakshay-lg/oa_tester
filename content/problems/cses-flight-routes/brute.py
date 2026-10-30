import sys
import heapq
# Best-first search over whole routes, with no limit per city: routes leave the queue in order of price, and
# the first k that end at city n are the answer (fine for small graphs).
data = sys.stdin.read().split()
n, m, k = int(data[0]), int(data[1]), int(data[2])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b, c = map(int, data[3 + 3 * i:6 + 3 * i])
    adj[a].append((b, c))
pq = [(0, 1)]
found = []
while pq and len(found) < k:
    d, v = heapq.heappop(pq)
    if v == n:
        found.append(d)
    for u, c in adj[v]:
        heapq.heappush(pq, (d + c, u))
print(' '.join(map(str, found)))
