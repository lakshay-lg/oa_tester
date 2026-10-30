import sys
from itertools import combinations
# Spells every right/down path (fine for n ≤ 7) and keeps the smallest string.
data = sys.stdin.read().split()
n = int(data[0])
g = data[1:1 + n]
best = None
for downs in combinations(range(2 * n - 2), n - 1):
    down = set(downs)
    i = j = 0
    s = [g[0][0]]
    for step in range(2 * n - 2):
        if step in down:
            i += 1
        else:
            j += 1
        s.append(g[i][j])
    s = ''.join(s)
    if best is None or s < best:
        best = s
print(best)
