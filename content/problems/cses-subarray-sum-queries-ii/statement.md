You get an array of `n` integers (possibly negative) and `q` questions. For each range `a … b`, report the
largest sum of a subarray lying inside it. The empty subarray counts, with sum 0. The array never changes.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`.
- Next `q` lines: two integers `a` and `b`.

## Output

For each question, one line with the largest subarray sum.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `−10⁹ ≤ xᵢ ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
