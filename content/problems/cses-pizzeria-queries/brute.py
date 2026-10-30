import sys
data = sys.stdin.buffer.read().split()
n, q = int(data[0]), int(data[1])
p = list(map(int, data[2:2 + n]))
i = 2 + n
out = []
for _ in range(q):
    if data[i] == b'1':
        p[int(data[i + 1]) - 1] = int(data[i + 2])
        i += 3
    else:
        k = int(data[i + 1]) - 1
        i += 2
        out.append(min(p[a] + abs(a - k) for a in range(n)))
print('\n'.join(map(str, out)))
