You get a tree with `n` nodes rooted at node 1, each node with a value. Process `q` queries: change the value of
node `s`, or report the sum of the values on the path from the root to `s` (both ends included).

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `v₁ … vₙ`, the values.
- Next `n − 1` lines: two integers, an edge.
- Next `q` lines: either `1 s x` (node `s` now has value `x`) or `2 s` (the sum on the path from the root to `s`).

## Output

For each query of the second kind, one line with the sum.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ a, b, s ≤ n`
- `1 ≤ vᵢ, x ≤ 10⁹`
