You keep an array of `n` integers and process `q` queries of three kinds: add `x` to every value at positions
`a … b`, set every value at positions `a … b` to `x`, or report the sum of the values at positions `a … b`.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `t₁ … tₙ`.
- Next `q` lines: `1 a b x` (add), `2 a b x` (set) or `3 a b` (sum).

## Output

For each sum query, one line with the sum.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ tᵢ, x ≤ 10⁶`
- `1 ≤ a ≤ b ≤ n`
