import sys
from functools import lru_cache
# Checks every glide directly and finds the longest route with a memoized search (fine for small n).
sys.setrecursionlimit(10000)
data = sys.stdin.read().split()
n = int(data[0])
h = list(map(int, data[1:1 + n]))

def can_glide(a, b):
    lo, hi = min(a, b), max(a, b)
    return h[a] > h[b] and all(h[a] > h[k] for k in range(lo + 1, hi))

@lru_cache(maxsize=None)
def longest(a):
    return 1 + max((longest(b) for b in range(n) if b != a and can_glide(a, b)), default=0)

print(max(longest(a) for a in range(n)))
