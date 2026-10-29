## What it is really asking

Indices stop mattering once you notice the pairs are ordered over **all** index combinations. The answer is simply: for every element `v`, how many elements `w` (itself included) satisfy `lowerLimit − v ≤ w ≤ upperLimit − v`. Sorting turns each of those into a range count.

## Approach

1. Sort `arr`. Pair order no longer matters because every `(x, y)` combination is counted.
2. For each value `v`, the partners that work are the values in `[lowerLimit − v, upperLimit − v]`. Count them with `lower_bound` and `upper_bound`.
3. Summing over all `v` counts each ordered pair `(x, y)` exactly once, and each self pair `(x, x)` exactly once, which is what the statement asks.

## Complexity

Time `O(n log n)` for the sort and the `n` pairs of binary searches. Extra space `O(1)` beyond the sort.

## Pitfalls

- The classic two-pointer count over `i ≤ j` gives **unordered** pairs. Returning that directly undercounts every pair with `x ≠ y` by half, which is the usual reason a submission passes only the trivial cases. Either use the per-element range count, or convert with `2 · (pairs with i < j) + (pairs with i = j)`.
- `lowerLimit − v` and sums like `arr[x] + arr[y]` reach ±2·10⁹, past `int`. Do the arithmetic in 64-bit.
- The answer can be as large as `n² = 4·10¹⁰`, so the counter must be 64-bit too.
- A double loop over all pairs is `O(n²)`: 4·10¹⁰ steps at the maximum `n`, far beyond any time limit.
