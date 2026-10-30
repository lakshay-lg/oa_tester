## Approach

The answer is the lowest common ancestor. Since bosses have smaller numbers, depths come in one pass:
`depth[i] = depth[eᵢ] + 1`. Build binary lifting `up[j][v]` (the root is its own boss, so jumps past the top
stay there).

For a question, lift the deeper of `a`, `b` by the depth difference (bit by bit). If they are equal, done.
Otherwise, for `j` from high to low, if `up[j][a] ≠ up[j][b]` move both up; afterwards their parents coincide
and `up[0][a]` is the answer.

## Complexity

Time `O((n + q) log n)`, space `O(n log n)`.

## Pitfalls

- `a` may be a boss of `b` (or `a = b`): handle it after equalising depths.
- Walking up one level at a time is `O(n)` per question on a chain.
