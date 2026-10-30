import sys
# Different method: walk teleporters from x until a planet repeats, then skip whole cycles.
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
t = [0] + list(map(int, data[2:2 + n]))
out = []
for i in range(q):
    x, k = int(data[2 + n + 2 * i]), int(data[3 + n + 2 * i])
    seen = {}
    path = []
    v = x
    while v not in seen and len(path) <= k:
        seen[v] = len(path)
        path.append(v)
        v = t[v]
    if k < len(path):
        out.append(path[k])
    else:
        start = seen[v]
        cycle = len(path) - start
        out.append(path[start + (k - start) % cycle])
print('\n'.join(map(str, out)))
