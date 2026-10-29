import sys
data = sys.stdin.read().split()
n = int(data[0])
mv = sorted((int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n))
best = 0
for mask in range(1 << n):
    chosen = [mv[i] for i in range(n) if mask >> i & 1]
    if all(chosen[i][1] <= chosen[i + 1][0] for i in range(len(chosen) - 1)):
        best = max(best, len(chosen))
print(best)
