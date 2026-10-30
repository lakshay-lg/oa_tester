import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
out = []
for i in range(q):
    a, b = int(data[2 + n + 2 * i]), int(data[3 + n + 2 * i])
    best = cur = 0
    for y in x[a - 1:b]:
        cur = max(0, cur + y)
        best = max(best, cur)
    out.append(best)
print('\n'.join(map(str, out)))
