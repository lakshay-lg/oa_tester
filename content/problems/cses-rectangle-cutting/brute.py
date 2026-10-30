import sys
from functools import lru_cache
# Top-down: try every first cut at every position, then solve both pieces (fine for small sides).
sys.setrecursionlimit(10000)
a, b = map(int, sys.stdin.read().split()[:2])

@lru_cache(maxsize=None)
def cuts(w, h):
    if w == h:
        return 0
    options = [cuts(i, h) + cuts(w - i, h) for i in range(1, w)]
    options += [cuts(w, j) + cuts(w, h - j) for j in range(1, h)]
    return 1 + min(options)

print(cuts(a, b))
