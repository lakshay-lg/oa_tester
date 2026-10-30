import sys
from itertools import combinations
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
a = list(map(int, data[2:2 + n]))
for c in combinations(range(n), 4):
    if sum(a[i] for i in c) == x:
        print(*(i + 1 for i in c))
        break
else:
    print('IMPOSSIBLE')
