## Approach

Each question is a difference of two prefix questions: (positions `≤ b` with value in `c … d`) minus
(positions `≤ a − 1` with value in `c … d`). Answer them offline with a sweep over positions:

1. Sort a copy of the array. A value's rank is its `lower_bound` index plus one; the values in `c … d` are
   exactly the ranks in `lower_bound(c) + 1 … upper_bound(d)`.
2. Attach each question to position `b` with sign `+` and to `a − 1` with sign `−` (skip position 0).
3. Sweep `p = 1 … n`: add `+1` at `xₚ`'s rank in a Fenwick tree, then for every question attached to `p`,
   add `sign · (prefix(upper_bound(d)) − prefix(lower_bound(c)))` to its answer.

A merge sort tree or a wavelet tree answers online in `O(log² n)` or `O(log n)` per question.

## Complexity

Time `O((n + q) log n)`, space `O(n + q)`.

## Pitfalls

- Both bounds are inclusive, on positions and on values.
- `c` and `d` need not occur in the array: use `lower_bound` / `upper_bound`, not exact lookups.
