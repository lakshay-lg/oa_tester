import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
h = list(map(int, data[2:2 + n]))
out = []
for i in range(q):
    a, b = int(data[2 + n + 2 * i]), int(data[3 + n + 2 * i])
    tallest = seen = 0
    for v in h[a - 1:b]:
        if v > tallest:
            tallest = v
            seen += 1
    out.append(seen)
print('\n'.join(map(str, out)))
