def findMinIncrease(threadSize):
    # Enumerate every set of non-adjacent indices in 1..n-2, keep the largest sets, cheapest cost wins.
    a = threadSize
    n = len(a)
    slots = list(range(1, n - 1))
    best_count, best_cost = -1, None
    for mask in range(1 << len(slots)):
        chosen = [slots[i] for i in range(len(slots)) if mask >> i & 1]
        if any(y - x < 2 for x, y in zip(chosen, chosen[1:])):
            continue
        cost = sum(max(0, max(a[i - 1], a[i + 1]) + 1 - a[i]) for i in chosen)
        if len(chosen) > best_count or (len(chosen) == best_count and cost < best_cost):
            best_count, best_cost = len(chosen), cost
    return best_cost
