import sys
# Different method: depth-first search, listing courses in reverse order of finishing, with colours to detect
# cycles (fine for small inputs).
sys.setrecursionlimit(10000)
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))
color = [0] * (n + 1)
done = []
cyclic = False

def dfs(v):
    global cyclic
    color[v] = 1
    for u in adj[v]:
        if color[u] == 1:
            cyclic = True
        elif color[u] == 0:
            dfs(u)
    color[v] = 2
    done.append(v)

for v in range(1, n + 1):
    if not color[v]:
        dfs(v)
print('IMPOSSIBLE' if cyclic else ' '.join(map(str, reversed(done))))
