import sys
# Backtracking over the street to take next (fine for small m).
sys.setrecursionlimit(10000)
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    adj[a].append((b, i))
    adj[b].append((a, i))
used = [False] * m
route = [1]

def go(v, left):
    if left == 0:
        return v == 1
    for u, i in adj[v]:
        if not used[i]:
            used[i] = True
            route.append(u)
            if go(u, left - 1):
                return True
            route.pop()
            used[i] = False
    return False

print(' '.join(map(str, route)) if go(1, m) else 'IMPOSSIBLE')
