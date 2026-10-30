You get an array of `n` integers and `q` questions. Each question gives positions `a … b` and values
`c … d`: how many positions `i` in `a … b` have `c ≤ xᵢ ≤ d`?

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`.
- Next `q` lines: four integers `a b c d`.

## Output

For each question, one line with the count.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ xᵢ ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
- `1 ≤ c ≤ d ≤ 10⁹`
