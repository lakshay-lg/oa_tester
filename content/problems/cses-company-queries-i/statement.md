A company's `n` employees are numbered `1 … n`; employee 1 is the director, and every other employee's boss has
a smaller number. Answer `q` questions: who is `k` levels above employee `x` (the boss of the boss … `k` times)?

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n − 1` integers `e₂ … eₙ`: the boss of employees `2 … n`.
- Next `q` lines: two integers `x` and `k`.

## Output

For each question, one line with the employee, or `-1` if the hierarchy above `x` has fewer than `k` levels.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ eᵢ ≤ i − 1`
- `1 ≤ x ≤ n`
- `1 ≤ k ≤ n`
