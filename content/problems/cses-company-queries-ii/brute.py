import sys
data = sys.stdin.read().split()
n, q = int(data[0]), int(data[1])
boss = [0, 0] + [int(v) for v in data[2:n + 1]]
out = []
for i in range(q):
    a, b = int(data[n + 1 + 2 * i]), int(data[n + 2 + 2 * i])
    above = set()
    while a:
        above.add(a)
        a = boss[a]
    while b not in above:
        b = boss[b]
    out.append(b)
print('\n'.join(map(str, out)))
