from typing import List


def findMaximumProfit(category: List[int], price: List[int]) -> int:
    cheapest = {}
    for c, p in zip(category, price):
        if c not in cheapest or p < cheapest[c]:
            cheapest[c] = p
    openers = sorted(cheapest.values())
    k = len(openers)
    profit = sum(p * (j + 1) for j, p in enumerate(openers))
    profit += (sum(price) - sum(openers)) * k
    return profit
