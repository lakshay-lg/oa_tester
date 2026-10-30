## Approach

A two-dimensional Fenwick tree: `t[i][j]` covers rows `i − (i & −i) + 1 … i` and columns
`j − (j & −j) + 1 … j`. Adding at `(y, x)` loops `i = y, y + (y & −y), …` and inside it `j = x, …`; a prefix
count loops downwards the same way. A rectangle is
`P(y₂, x₂) − P(y₁−1, x₂) − P(y₂, x₁−1) + P(y₁−1, x₁−1)`.

Build it in `O(n²)` instead of `n²` separate additions: put the squares in place, push every cell into its
parent along each row, then every row into its parent row.

## Complexity

Time `O(n² + q log² n)`, space `O(n²)`.

## Pitfalls

- A switch adds −1 when the square had a tree and +1 when it was empty: keep the map up to date.
- Rebuilding prefix sums after each change is `O(n²)` per change.
