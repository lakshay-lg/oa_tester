A game has `n` planets, and each planet has one teleporter that sends you to a fixed planet (possibly the same
one). Answer `q` questions: you are on planet `a` and want to reach planet `b`. What is the fewest number of
teleports needed?

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `t₁ … tₙ`: the teleporter of planet `i` leads to planet `tᵢ`.
- Next `q` lines: two integers `a` and `b`: a question.

## Output

For each question, the fewest teleports from `a` to `b`, or `-1` if `b` cannot be reached.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ tᵢ ≤ n`
- `1 ≤ a, b ≤ n`
