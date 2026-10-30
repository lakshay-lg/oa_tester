import sys
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
p = list(map(int, data[2:2 + n]))
out = []
i = 2 + n
for _ in range(q):
    t, a, b = data[i], int(data[i + 1]), int(data[i + 2])
    i += 3
    if t == '!':
        p[a - 1] = b
    else:
        out.append(sum(1 for s in p if a <= s <= b))
print('\n'.join(map(str, out)))
