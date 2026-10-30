import sys
from collections import deque
# Breadth-first search over strings, one operation per step (fine for strings of a few letters). An optimal
# sequence never needs a string longer than both inputs, nor letters that the target does not contain.
data = sys.stdin.read().split()
s, t = data[0], data[1]
letters = sorted(set(t))
limit = max(len(s), len(t))
dist = {s: 0}
queue = deque([s])
while queue:
    u = queue.popleft()
    if u == t:
        break
    nxt = []
    for i in range(len(u)):
        nxt.append(u[:i] + u[i + 1:])
        for ch in letters:
            nxt.append(u[:i] + ch + u[i + 1:])
    if len(u) < limit:
        for i in range(len(u) + 1):
            for ch in letters:
                nxt.append(u[:i] + ch + u[i:])
    for v in nxt:
        if v not in dist:
            dist[v] = dist[u] + 1
            queue.append(v)
print(dist[t])
