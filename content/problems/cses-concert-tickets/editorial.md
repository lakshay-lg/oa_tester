## Approach

Keep the unsold prices in a `multiset` (prices can repeat). For a customer with limit `t`:

1. `it = prices.upper_bound(t)` is the first price greater than `t`.
2. If `it == prices.begin()`, every price is above `t`: print `-1`.
3. Otherwise `--it` is the largest price ≤ `t`. Print it and `prices.erase(it)`.

## Complexity

Time `O((n + m) log n)`. Space `O(n)` for the set.

## Pitfalls

- Erase **by iterator**. `prices.erase(value)` removes every ticket with that price.
- Scanning a sorted array for each customer and marking tickets as sold is `O(n·m)` in the worst case.
