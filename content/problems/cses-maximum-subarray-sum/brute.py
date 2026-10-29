import sys
data = sys.stdin.read().split()
n = int(data[0])
x = list(map(int, data[1:1 + n]))
best = None
for i in range(n):
    s = 0
    for j in range(i, n):
        s += x[j]
        if best is None or s > best:
            best = s
print(best)
