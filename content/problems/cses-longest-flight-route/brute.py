import sys
# Different method: list every route from city 1 (the graph has no cycles) and keep the longest that ends at n
# (fine for small graphs).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))
best = None
stack = [[1]]
while stack:
    route = stack.pop()
    if route[-1] == n and (best is None or len(route) > len(best)):
        best = route
    for u in adj[route[-1]]:
        stack.append(route + [u])
if best is None:
    print('IMPOSSIBLE')
else:
    print(len(best))
    print(' '.join(map(str, best)))
