## Approach

A segment tree node stores four numbers for its range: the total `sum`, the best prefix `pre`, the best
suffix `suf` and the best subarray `best` (each at least 0, since the empty choice is allowed). A leaf with
value `v` is `(v, m, m, m)` with `m = max(0, v)`, and a left range `L` followed by a right range `R` combine
into

- `sum = L.sum + R.sum`
- `pre = max(L.pre, L.sum + R.pre)`
- `suf = max(R.suf, R.sum + L.suf)`
- `best = max(L.best, R.best, L.suf + R.pre)`: the best subarray is inside one half or crosses the middle.

After changing a leaf, recompute its ancestors; the answer is the root's `best`.

## Complexity

Time `O(n + m log n)`, space `O(n)`.

## Pitfalls

- Sums reach `2·10¹⁴`: 64-bit.
- When every value is negative the answer is 0 (the empty subarray), not the largest value.
