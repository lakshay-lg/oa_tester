import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
t = list(map(int, data[2:2 + n]))
p = 2 + n
out = []
for _ in range(q):
    kind, a, b = int(data[p]), int(data[p + 1]), int(data[p + 2])
    if kind == 3:
        out.append(sum(t[a - 1:b]))
        p += 3
        continue
    x = int(data[p + 3])
    p += 4
    for i in range(a - 1, b):
        t[i] = t[i] + x if kind == 1 else x
print('\n'.join(map(str, out)))
