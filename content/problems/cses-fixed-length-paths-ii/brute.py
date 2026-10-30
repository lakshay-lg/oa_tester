import sys
# Different method: a BFS from every node, counting the nodes at a suitable distance (each path twice).

def adjacency(n, pairs):
    adj = [[] for _ in range(n + 1)]
    for a, b in pairs:
        adj[a].append(b)
        adj[b].append(a)
    return adj

def bfs(adj, s):
    dist = [-1] * len(adj)
    dist[s] = 0
    queue = [s]
    for v in queue:
        for u in adj[v]:
            if dist[u] < 0:
                dist[u] = dist[v] + 1
                queue.append(u)
    return dist

data = sys.stdin.read().split()
n, lo, hi = int(data[0]), int(data[1]), int(data[2])
adj = adjacency(n, [(int(data[3 + 2 * i]), int(data[3 + 1 + 2 * i])) for i in range(n - 1)])
total = 0
for s in range(1, n + 1):
    total += sum(1 for d in bfs(adj, s)[1:] if lo <= d <= hi)
print(total // 2)
