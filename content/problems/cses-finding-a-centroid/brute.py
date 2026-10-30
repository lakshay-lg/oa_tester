import sys
# Different method: try every node and check the sizes of the parts left after removing it.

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
n = int(data[0])
adj = adjacency(n, [(int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n - 1)])
for c in range(1, n + 1):
    ok = True
    for u in adj[c]:
        seen = {c, u}
        stack = [u]
        while stack:
            for w in adj[stack.pop()]:
                if w not in seen:
                    seen.add(w)
                    stack.append(w)
        if len(seen) - 1 > n // 2:
            ok = False
            break
    if ok:
        print(c)
        break
