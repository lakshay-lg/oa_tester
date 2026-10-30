A company's `n` employees are numbered `1 … n`; employee 1 is the director, and every other employee's boss has
a smaller number. Answer `q` questions: who is the lowest-ranked person that is a boss (at any level) of both
`a` and `b`? An employee counts as their own boss here, so if `a` is above `b` the answer is `a`.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n − 1` integers `e₂ … eₙ`: the boss of employees `2 … n`.
- Next `q` lines: two integers `a` and `b`.

## Output

For each question, one line with the lowest common boss.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ eᵢ ≤ i − 1`
- `1 ≤ a, b ≤ n`
