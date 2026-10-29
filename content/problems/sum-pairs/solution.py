from bisect import bisect_left, bisect_right
from typing import List


def getNumberOfPairs(arr: List[int], lowerLimit: int, upperLimit: int) -> int:
    a = sorted(arr)
    total = 0
    for v in a:
        # partners w with lowerLimit - v <= w <= upperLimit - v
        total += bisect_right(a, upperLimit - v) - bisect_left(a, lowerLimit - v)
    return total
