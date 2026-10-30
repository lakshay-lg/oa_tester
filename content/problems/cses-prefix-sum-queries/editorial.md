## Approach

A segment tree whose nodes hold a pair `(sum, pre)`: the total of the node's range and its largest prefix
sum (at least 0). A leaf with value `v` is `(v, max(0, v))`, and two neighbouring ranges `L` then `R`
combine into `(L.sum + R.sum, max(L.pre, L.sum + R.pre))`.

A query collects the covering nodes in order: in the bottom-up loop, keep a left result that grows to the
right (`left = join(left, node)`) and a right result that grows to the left (`right = join(node, right)`),
and answer `join(left, right).pre`. `(0, 0)` is a neutral starting value for both.

## Complexity

Time `O(n + q log n)`, space `O(n)`.

## Pitfalls

- The join is not commutative: joining pieces out of order gives wrong answers on some ranges only.
- The answer is never negative (the empty prefix), but sums can reach `±2·10¹⁴`.
