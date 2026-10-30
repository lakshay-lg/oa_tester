import sys
from collections import deque
# Different method: breadth-first search from every city not reached yet.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[a].append(b)
    adj[b].append(a)
seen = [False] * (n + 1)
reps = []
for s in range(1, n + 1):
    if seen[s]:
        continue
    reps.append(s)
    seen[s] = True
    queue = deque([s])
    while queue:
        v = queue.popleft()
        for u in adj[v]:
            if not seen[u]:
                seen[u] = True
                queue.append(u)
print(len(reps) - 1)
for a, b in zip(reps, reps[1:]):
    print(a, b)
