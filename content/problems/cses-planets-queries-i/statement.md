A game has `n` planets, and each planet has one teleporter that sends you to a fixed planet (possibly the same
one). Answer `q` questions: if you start on planet `x` and use teleporters `k` times, where do you end up?

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `t₁ … tₙ`: the teleporter of planet `i` leads to planet `tᵢ`.
- Next `q` lines: two integers `x` and `k`: a question.

## Output

For each question, the planet where you end up.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ tᵢ ≤ n`
- `1 ≤ x ≤ n`
- `0 ≤ k ≤ 10⁹`
