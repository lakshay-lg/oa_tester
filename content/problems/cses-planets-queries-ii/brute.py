import sys
# Different method: walk from a until b appears or a planet repeats (fine for small n).
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
t = [0] + list(map(int, data[2:2 + n]))
out = []
for i in range(q):
    a, b = int(data[2 + n + 2 * i]), int(data[3 + n + 2 * i])
    seen = set()
    v, steps, ans = a, 0, -1
    while v not in seen:
        if v == b:
            ans = steps
            break
        seen.add(v)
        v = t[v]
        steps += 1
    out.append(ans)
print('\n'.join(map(str, out)))
