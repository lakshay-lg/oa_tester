## Approach

A segment tree node stores four numbers for its range: the total `sum`, the best prefix `pre`, the best
suffix `suf` and the best subarray `best` (each at least 0, since the empty choice is allowed). A leaf with
value `v` is `(v, m, m, m)` with `m = max(0, v)`, and a left range `L` followed by a right range `R` combine
into

- `sum = L.sum + R.sum`
- `pre = max(L.pre, L.sum + R.pre)`
- `suf = max(R.suf, R.sum + L.suf)`
- `best = max(L.best, R.best, L.suf + R.pre)`: the best subarray is inside one half or crosses the middle.

A question collects the covering nodes in order: in the bottom-up loop keep a left result that grows to the
right (`left = join(left, node)`) and a right result that grows to the left (`right = join(node, right)`),
and answer `join(left, right).best`. `(0, 0, 0, 0)` is a neutral starting value.

## Complexity

Time `O(n + q log n)`, space `O(n)`.

## Pitfalls

- Joining nodes out of order breaks `pre` and `suf` and gives wrong answers on some ranges only.
- Sums reach `2·10¹⁴`: 64-bit.
