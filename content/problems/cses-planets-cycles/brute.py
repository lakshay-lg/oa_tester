import sys
# Simulates the walk from every planet (fine for small n).
data = sys.stdin.read().split()
n = int(data[0])
t = [0] + list(map(int, data[1:1 + n]))
out = []
for s in range(1, n + 1):
    seen = {s}
    v, steps = t[s], 1
    while v not in seen:
        seen.add(v)
        v = t[v]
        steps += 1
    out.append(steps)
print(' '.join(map(str, out)))
