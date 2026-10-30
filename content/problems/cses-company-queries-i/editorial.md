## Approach

Binary lifting. Let `up[0][v]` be `v`'s boss (0 for the director, with `up[j][0] = 0`), and
`up[j][v] = up[j−1][up[j−1][v]]`, the employee `2ʲ` levels up. Since every boss has a smaller number, filling
each level in increasing `v` works.

For a question, go through the bits of `k`: for every set bit `j`, replace `x` by `up[j][x]`. If `x` becomes 0
the answer is `-1`.

## Complexity

Time `O((n + q) log n)`, space `O(n log n)`: 18 levels.

## Pitfalls

- `k` can be as large as `n`, more than the height of the tree: stop at 0 instead of indexing outside the
  table.
