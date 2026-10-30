import sys
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
boss = [0, 0] + [int(v) for v in data[2:n + 1]]
out = []
for i in range(q):
    x, k = int(data[n + 1 + 2 * i]), int(data[n + 2 + 2 * i])
    while k and x:
        x = boss[x]
        k -= 1
    out.append(x if x else -1)
print('\n'.join(map(str, out)))
