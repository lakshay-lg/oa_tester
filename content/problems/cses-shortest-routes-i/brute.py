import sys
# Different method: Bellman-Ford, relaxing every flight until nothing changes.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
edges = [tuple(map(int, data[2 + 3 * i:5 + 3 * i])) for i in range(m)]
INF = float('inf')
dist = [INF] * (n + 1)
dist[1] = 0
for _ in range(n):
    changed = False
    for a, b, c in edges:
        if dist[a] + c < dist[b]:
            dist[b] = dist[a] + c
            changed = True
    if not changed:
        break
print(' '.join(str(d) for d in dist[1:]))
