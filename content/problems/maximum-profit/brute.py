from itertools import permutations


def findMaximumProfit(category, price):
    # Try every selling order.
    n = len(category)
    best = 0
    for order in permutations(range(n)):
        seen, total = set(), 0
        for i in order:
            seen.add(category[i])
            total += price[i] * len(seen)
        best = max(best, total)
    return best
