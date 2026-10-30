You get an array of `n` integers and `q` questions. Each question names a range of positions `a … b`;
answer with the bitwise xor of the values in that range. The array never changes.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`.
- Next `q` lines: two integers `a` and `b`, a range of positions.

## Output

For each question, one line with the xor.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ xᵢ ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
