import sys
from collections import deque
# Different method: add roads one by one to a forest. The first road whose ends are already connected closes a
# cycle with the forest path between them.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
parent = list(range(n + 1))
forest = [[] for _ in range(n + 1)]

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    if find(a) == find(b):
        prev = {a: None}
        queue = deque([a])
        while b not in prev:
            v = queue.popleft()
            for u in forest[v]:
                if u not in prev:
                    prev[u] = v
                    queue.append(u)
        path = [b]
        while path[-1] != a:
            path.append(prev[path[-1]])
        trip = path + [b]
        print(len(trip))
        print(' '.join(map(str, trip)))
        sys.exit()
    parent[find(a)] = find(b)
    forest[a].append(b)
    forest[b].append(a)
print('IMPOSSIBLE')
