import sys
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(n - 1):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[a].append(b)
    adj[b].append(a)
out = []
for i in range(q):
    a, b = int(data[2 * n + 2 * i]), int(data[2 * n + 1 + 2 * i])
    dist = {a: 0}
    queue = [a]
    for v in queue:
        for u in adj[v]:
            if u not in dist:
                dist[u] = dist[v] + 1
                queue.append(u)
    out.append(dist[b])
print('\n'.join(map(str, out)))
