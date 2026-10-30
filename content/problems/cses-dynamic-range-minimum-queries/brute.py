import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
p = 2 + n
out = []
for _ in range(q):
    t, a, b = int(data[p]), int(data[p + 1]), int(data[p + 2])
    p += 3
    if t == 1:
        x[a - 1] = b
    else:
        out.append(min(x[a - 1:b]))
print('\n'.join(map(str, out)))
