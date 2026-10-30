import sys
data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
h = list(map(int, data[2:2 + n]))
out = []
for r in map(int, data[2 + n:2 + n + m]):
    got = 0
    for i in range(n):
        if h[i] >= r:
            h[i] -= r
            got = i + 1
            break
    out.append(got)
print(' '.join(map(str, out)))
