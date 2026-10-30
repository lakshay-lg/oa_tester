import sys
# Different method: the minimum cut. Try every set of computers containing 1 but not n, and add up the speeds
# of connections leaving it (fine for n ≤ 10).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
arcs = [tuple(map(int, data[2 + 3 * i:5 + 3 * i])) for i in range(m)]
if n == 1:
    print(0)
    sys.exit()
best = None
middle = list(range(2, n))
for mask in range(1 << len(middle)):
    side = {1} | {middle[i] for i in range(len(middle)) if mask >> i & 1}
    cut = sum(c for a, b, c in arcs if a in side and b not in side)
    best = cut if best is None else min(best, cut)
print(best)
