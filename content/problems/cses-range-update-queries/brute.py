import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
p = 2 + n
out = []
for _ in range(q):
    if data[p] == b'1':
        a, b, u = int(data[p + 1]), int(data[p + 2]), int(data[p + 3])
        p += 4
        for i in range(a - 1, b):
            x[i] += u
    else:
        out.append(x[int(data[p + 1]) - 1])
        p += 2
print('\n'.join(map(str, out)))
