import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
out = []
for i in range(q):
    a, b, c, d = map(int, data[2 + n + 4 * i:6 + n + 4 * i])
    out.append(sum(1 for v in x[a - 1:b] if c <= v <= d))
print('\n'.join(map(str, out)))
