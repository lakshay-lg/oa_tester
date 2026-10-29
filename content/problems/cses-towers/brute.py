import sys
from functools import lru_cache
data = sys.stdin.read().split()
n = int(data[0])
k = list(map(int, data[1:1 + n]))

# Exhaustive: try every legal placement; state = cube index and the sorted tops.
@lru_cache(maxsize=None)
def best(i, tops):
    if i == n:
        return len(tops)
    res = best(i + 1, tuple(sorted(tops + (k[i],))))
    for j, t in enumerate(tops):
        if t > k[i]:
            res = min(res, best(i + 1, tuple(sorted(tops[:j] + (k[i],) + tops[j + 1:]))))
    return res

print(best(0, ()))
