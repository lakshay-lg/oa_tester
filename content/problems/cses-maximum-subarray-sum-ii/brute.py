import sys
data = sys.stdin.read().split()
n, a, b = int(data[0]), int(data[1]), int(data[2])
x = list(map(int, data[3:3 + n]))
best = None
for i in range(n):
    s = 0
    for j in range(i, min(n, i + b)):
        s += x[j]
        if j - i + 1 >= a and (best is None or s > best):
            best = s
print(best)
