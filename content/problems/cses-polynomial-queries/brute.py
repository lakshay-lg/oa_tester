import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
t = list(map(int, data[2:2 + n]))
p = 2 + n
out = []
for _ in range(q):
    kind, a, b = int(data[p]), int(data[p + 1]), int(data[p + 2])
    p += 3
    if kind == 1:
        for i in range(a - 1, b):
            t[i] += i - a + 2
    else:
        out.append(sum(t[a - 1:b]))
print('\n'.join(map(str, out)))
