You keep an array of `n` integers and process `q` queries of two kinds: set the value at one position, or
check whether all the values at positions `a … b` are different from each other.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`.
- Next `q` lines: either `1 k u` (position `k` now holds `u`) or `2 a b` (a question about positions `a … b`).

## Output

For each query of the second kind, one line: `YES` if every value in the range is distinct, `NO` otherwise.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ xᵢ, u ≤ 10⁹`
- `1 ≤ k ≤ n`
- `1 ≤ a ≤ b ≤ n`
