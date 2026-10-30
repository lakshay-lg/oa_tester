You keep an array of `n` integers and process `q` queries of two kinds: add `u` to every value at positions
`a … b`, or report the current value at position `k`.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`.
- Next `q` lines: either `1 a b u` (add `u` to positions `a … b`) or `2 k` (a question about position `k`).

## Output

For each query of the second kind, one line with the value.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ xᵢ, u ≤ 10⁹`
- `1 ≤ k ≤ n`
- `1 ≤ a ≤ b ≤ n`
