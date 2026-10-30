## Approach

Build two-dimensional prefix sums: `S[y][x]` counts the trees in rows `1 … y` and columns `1 … x`, with
`S[y][x] = S[y−1][x] + S[y][x−1] − S[y−1][x−1] + (tree at (y, x))` (the overlap was added twice). By the same
inclusion–exclusion, the rectangle `(y₁, x₁) … (y₂, x₂)` holds
`S[y₂][x₂] − S[y₁−1][x₂] − S[y₂][x₁−1] + S[y₁−1][x₁−1]` trees.

## Complexity

Time `O(n² + q)`, space `O(n²)`.

## Pitfalls

- Questions give the row first (`y`), then the column (`x`).
- Use an extra zero row and column so the formulas need no special cases at the border.
