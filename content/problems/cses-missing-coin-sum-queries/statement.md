You have `n` coins in a row, numbered `1 … n`, each with a positive value. For each of `q` questions you may
use only coins `a … b`: what is the smallest positive sum you cannot pay exactly with some of them (each coin
at most once)?

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`, the coin values.
- Next `q` lines: two integers `a` and `b`.

## Output

For each question, one line with the smallest sum that cannot be made.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ xᵢ ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
