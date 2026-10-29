import sys
from functools import lru_cache

# Exhaustive: the first unseated child either rides alone or with any unseated child that fits.
data = sys.stdin.read().split()
n, x = int(data[0]), int(data[1])
p = list(map(int, data[2:2 + n]))

@lru_cache(maxsize=None)
def best(mask):
    if mask == 0:
        return 0
    i = (mask & -mask).bit_length() - 1
    rest = mask & ~(1 << i)
    res = 1 + best(rest)
    for j in range(n):
        if rest >> j & 1 and p[i] + p[j] <= x:
            res = min(res, 1 + best(rest & ~(1 << j)))
    return res

print(best((1 << n) - 1))
