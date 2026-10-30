import sys
# Tries every set of projects (fine for n ≤ 12) and keeps the best one without shared days.
data = sys.stdin.read().split()
n = int(data[0])
proj = [tuple(map(int, data[1 + 3 * i:4 + 3 * i])) for i in range(n)]
best = 0
for mask in range(1 << n):
    chosen = sorted(proj[i] for i in range(n) if mask >> i & 1)
    if all(chosen[k][1] < chosen[k + 1][0] for k in range(len(chosen) - 1)):
        best = max(best, sum(p for _, _, p in chosen))
print(best)
