import sys
data = sys.stdin.read().split()
n = int(data[0])
boss = [0, 0] + [int(v) for v in data[1:n]]
count = [0] * (n + 1)
for v in range(2, n + 1):
    b = boss[v]
    while b:
        count[b] += 1
        b = boss[b]
print(' '.join(map(str, count[1:])))
