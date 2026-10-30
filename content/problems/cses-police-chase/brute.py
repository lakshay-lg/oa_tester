import sys
from itertools import combinations
# Tries every set of streets, smallest first, until removing one separates 1 from n (fine for small m).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
streets = [(int(data[2 + 2 * i]), int(data[3 + 2 * i])) for i in range(m)]

def connected(closed):
    adj = [[] for _ in range(n + 1)]
    for i, (a, b) in enumerate(streets):
        if i not in closed:
            adj[a].append(b)
            adj[b].append(a)
    seen = {1}
    stack = [1]
    while stack:
        for u in adj[stack.pop()]:
            if u not in seen:
                seen.add(u)
                stack.append(u)
    return n in seen

for k in range(m + 1):
    found = next((c for c in combinations(range(m), k) if not connected(set(c))), None)
    if found is not None:
        print(k)
        for i in found:
            print(*streets[i])
        break
