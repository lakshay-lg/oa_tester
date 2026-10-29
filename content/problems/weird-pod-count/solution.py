import heapq
from typing import List


def getMinCost(pods: List[int], cost: List[int]) -> int:
    items = sorted(zip(pods, cost))
    n = len(items)
    waiting = []          # max-heap via negated costs
    waiting_sum = 0
    ans = 0
    cur = 0
    i = 0
    while i < n or waiting:
        if not waiting:
            cur = items[i][0]
        while i < n and items[i][0] == cur:
            heapq.heappush(waiting, -items[i][1])
            waiting_sum += items[i][1]
            i += 1
        waiting_sum += heapq.heappop(waiting)   # remove the most expensive (stored negated)
        ans += waiting_sum
        cur += 1
    return ans
