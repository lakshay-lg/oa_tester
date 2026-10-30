import sys
data = sys.stdin.read().split()
n = int(data[0])
color = [0] + data[1:1 + n]
adj = [[] for _ in range(n + 1)]
for i in range(n - 1):
    a, b = int(data[1 + n + 2 * i]), int(data[2 + n + 2 * i])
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
children = [[] for _ in range(n + 1)]
for v in order[1:]:
    children[parent[v]].append(v)
out = []
for v in range(1, n + 1):
    below = [v]
    for u in below:
        below.extend(children[u])
    out.append(len({color[u] for u in below}))
print(' '.join(map(str, out)))
