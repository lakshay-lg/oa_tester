import sys
from itertools import permutations
# Tries every order of the middle cities and multiplies the numbers of flights along it (fine for n ≤ 8).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
count = {}
for i in range(m):
    a, b = int(data[2 + 2 * i]), int(data[3 + 2 * i])
    count[(a, b)] = count.get((a, b), 0) + 1
total = 0
for middle in permutations(range(2, n)):
    route = [1, *middle, n]
    ways = 1
    for a, b in zip(route, route[1:]):
        ways *= count.get((a, b), 0)
        if not ways:
            break
    total += ways
print(total % 1000000007)
