import sys

def rooted(n, pairs):
    """parent and depth arrays for the tree rooted at node 1 (parent[1] = 0)."""
    adj = [[] for _ in range(n + 1)]
    for a, b in pairs:
        adj[a].append(b)
        adj[b].append(a)
    parent = [0] * (n + 1)
    depth = [0] * (n + 1)
    seen = [False] * (n + 1)
    seen[1] = True
    order = [1]
    for v in order:
        for u in adj[v]:
            if not seen[u]:
                seen[u] = True
                parent[u] = v
                depth[u] = depth[v] + 1
                order.append(u)
    return parent, depth

def path(parent, depth, a, b):
    """the nodes on the path from a to b."""
    left, right = [], []
    while depth[a] > depth[b]:
        left.append(a)
        a = parent[a]
    while depth[b] > depth[a]:
        right.append(b)
        b = parent[b]
    while a != b:
        left.append(a)
        right.append(b)
        a, b = parent[a], parent[b]
    return left + [a] + right[::-1]

data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
value = [0] + [int(v) for v in data[2:2 + n]]
parent, depth = rooted(n, [(int(data[2 + n + 2 * i]), int(data[3 + n + 2 * i])) for i in range(n - 1)])
p = 2 + n + 2 * (n - 1)

children = [[] for _ in range(n + 1)]
for v in range(2, n + 1):
    children[parent[v]].append(v)
out = []
for _ in range(q):
    if data[p] == '1':
        value[int(data[p + 1])] = int(data[p + 2])
        p += 3
    else:
        below = [int(data[p + 1])]
        p += 2
        for v in below:
            below.extend(children[v])
        out.append(sum(value[v] for v in below))
print('\n'.join(map(str, out)))
