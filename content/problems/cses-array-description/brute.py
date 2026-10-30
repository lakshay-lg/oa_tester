import sys
from itertools import product
# Tries every way to fill in the unknown values (fine for n ≤ 7, m ≤ 4).
data = sys.stdin.read().split()
n, m = int(data[0]), int(data[1])
x = list(map(int, data[2:2 + n]))
choices = [range(1, m + 1) if v == 0 else [v] for v in x]
count = 0
for arr in product(*choices):
    if all(abs(arr[i] - arr[i + 1]) <= 1 for i in range(n - 1)):
        count += 1
print(count % 1000000007)
