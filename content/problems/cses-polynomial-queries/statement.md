You keep an array of `n` integers and process `q` queries of two kinds: for a range `a … b`, add 1 to the
value at `a`, 2 to the value at `a + 1`, 3 to the next one and so on up to `b`; or report the sum of the
values at positions `a … b`.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `t₁ … tₙ`.
- Next `q` lines: `1 a b` (add the progression) or `2 a b` (sum).

## Output

For each sum query, one line with the sum.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ tᵢ ≤ 10⁶`
- `1 ≤ a ≤ b ≤ n`
