import sys
from itertools import combinations
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
a = list(map(int, data[2:2 + n]))
for i, j, k in combinations(range(n), 3):
    if a[i] + a[j] + a[k] == x:
        print(i + 1, j + 1, k + 1)
        break
else:
    print('IMPOSSIBLE')
