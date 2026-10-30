import sys
from collections import deque
# Breadth-first search from n: the first time 0 is reached gives the fewest steps.
n = int(sys.stdin.read().split()[0])
dist = {n: 0}
queue = deque([n])
while queue:
    v = queue.popleft()
    if v == 0:
        break
    for ch in set(str(v)):
        d = int(ch)
        if d and v - d not in dist:
            dist[v - d] = dist[v] + 1
            queue.append(v - d)
print(dist[0])
