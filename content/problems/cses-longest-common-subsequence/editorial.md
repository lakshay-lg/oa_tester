## Approach

Let `L[i][j]` be the length of a longest common subsequence of `a₁ … aᵢ` and `b₁ … bⱼ`:

- if `aᵢ = bⱼ`, use this pair: `L[i][j] = L[i − 1][j − 1] + 1`;
- otherwise one of the two last values is unused: `L[i][j] = max(L[i − 1][j], L[i][j − 1])`.

The length is `L[n][m]`. To recover a sequence, start at `(n, m)`: if `aᵢ = bⱼ`, record the value and step to
`(i − 1, j − 1)`; otherwise step to whichever of `(i − 1, j)` and `(i, j − 1)` has the larger `L`. The recorded
values, reversed, form a longest common subsequence.

## Complexity

Time `O(n·m)`, space `O(n·m)` for the table (10⁶ entries).

## Pitfalls

- The walk back needs the whole table, not only two rows.
- Print values, not positions, in left-to-right order.
