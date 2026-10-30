## Approach

Answer offline, with the questions grouped by their right end `b`. Sweep `p = 1 … n` and keep a Fenwick
tree that has a 1 at the latest occurrence (so far) of every value: on reaching `p`, remove the mark at the
previous occurrence of `xₚ` (if any) and put one at `p`. For every question with `b = p`, each distinct value
in `a … b` has exactly one mark inside the range (its last occurrence up to `b`), so the answer is the
tree's sum over `a … b`.

Values go up to `10⁹`; compress them (sort and binary search) to index the "previous occurrence" array.

## Complexity

Time `O((n + q) log n)`, space `O(n + q)`.

## Pitfalls

- Answers must be printed in the input order, not the sorted order.
- Mo's algorithm (`O((n + q)√n)`) also works but is much closer to the time limit.
