import sys
# Different method: walk every route from level 1 and count those that reach level n (fine for small graphs).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 2 * i])].append(int(data[3 + 2 * i]))
count = 0
stack = [1]
while stack:
    v = stack.pop()
    if v == n:
        count += 1
    stack.extend(adj[v])
print(count % 1000000007)
