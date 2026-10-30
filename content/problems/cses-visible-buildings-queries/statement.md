`n` buildings stand in a row, numbered `1 … n` from left to right, building `i` with height `hᵢ`. Looking from
the left end, you see a building if it is strictly taller than every building before it. Answer `q`
questions: if only buildings `a … b` existed, how many would you see?

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `h₁ … hₙ`.
- Next `q` lines: two integers `a` and `b`.

## Output

For each question, one line with the number of visible buildings.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ q ≤ 2·10⁵`
- `1 ≤ hᵢ ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
