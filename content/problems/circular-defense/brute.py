import sys
from itertools import combinations

# Smallest subset of towers whose coverage, taken around the circle, includes every tower.
data = sys.stdin.read().split()
n = int(data[0])
r = [int(data[2 + 2 * i]) for i in range(n)]
cover = []
for i in range(n):
    s = set()
    for d in range(-r[i], r[i] + 1):
        s.add((i + d) % n)
    cover.append(s)
everything = set(range(n))
for size in range(1, n + 1):
    if any(set().union(*(cover[i] for i in pick)) == everything for pick in combinations(range(n), size)):
        print(size)
        break
