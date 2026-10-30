import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
out = []
for i in range(q):
    a, b = int(data[2 + n + 2 * i]), int(data[3 + n + 2 * i])
    top = cost = 0
    for v in x[a - 1:b]:
        top = max(top, v)
        cost += top - v
    out.append(cost)
print('\n'.join(map(str, out)))
