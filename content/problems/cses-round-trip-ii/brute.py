import sys
from collections import deque
# Different method: for every flight a → b, search for a way back from b to a; together they form a cycle.
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
flights = []
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[a].append(b)
    flights.append((a, b))
for a, b in flights:
    prev = {b: None}
    queue = deque([b])
    while queue and a not in prev:
        v = queue.popleft()
        for u in adj[v]:
            if u not in prev:
                prev[u] = v
                queue.append(u)
    if a in prev:
        back = [a]
        while back[-1] != b:
            back.append(prev[back[-1]])
        trip = [a] + back[::-1]
        print(len(trip))
        print(' '.join(map(str, trip)))
        break
else:
    print('IMPOSSIBLE')
