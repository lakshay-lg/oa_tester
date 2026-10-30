import sys
from itertools import combinations
# Tries every set of possible pairs, largest first, until one has no boy or girl twice (fine for small k).
data = sys.stdin.read().split()
n, m, k = int(data[0]), int(data[1]), int(data[2])
pairs = [(int(data[3 + 2 * i]), int(data[4 + 2 * i])) for i in range(k)]
for r in range(min(n, m, k), -1, -1):
    found = next((c for c in combinations(pairs, r) if len({a for a, _ in c}) == r and len({b for _, b in c}) == r), None)
    if found is not None:
        print(r)
        for a, b in found:
            print(a, b)
        break
