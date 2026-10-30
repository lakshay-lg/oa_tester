import sys
# Different method: search over states (current room, rooms visited so far) and keep the most valuable visited
# set (fine for n ≤ 9).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
coins = [0] + list(map(int, data[2:2 + n]))
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + n + 2 * i])].append(int(data[3 + n + 2 * i]))
best = 0
seen = set()
stack = [(v, 1 << v) for v in range(1, n + 1)]
while stack:
    v, mask = stack.pop()
    if (v, mask) in seen:
        continue
    seen.add((v, mask))
    best = max(best, sum(coins[u] for u in range(1, n + 1) if mask >> u & 1))
    for u in adj[v]:
        stack.append((u, mask | 1 << u))
print(best)
