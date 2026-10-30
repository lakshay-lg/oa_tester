import sys
# Different method: DP over the tree, free[v] / best[v] = largest matching in v's subtree with v unmatched /
# with no restriction.
data = sys.stdin.read().split()
n = int(data[0])
adj = [[] for _ in range(n + 1)]
for i in range(n - 1):
    a, b = int(data[1 + 2 * i]), int(data[2 + 2 * i])
    adj[a].append(b)
    adj[b].append(a)
parent = [0] * (n + 1)
order = [1]
seen = [False] * (n + 1)
seen[1] = True
for v in order:
    for u in adj[v]:
        if not seen[u]:
            seen[u] = True
            parent[u] = v
            order.append(u)
free = [0] * (n + 1)
best = [0] * (n + 1)
for v in reversed(order):
    kids = [u for u in adj[v] if u != parent[v]]
    free[v] = sum(best[u] for u in kids)
    best[v] = free[v]
    for u in kids:
        best[v] = max(best[v], free[v] - best[u] + free[u] + 1)
print(best[1])
