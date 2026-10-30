You get an array of `n` integers. The only operation adds 1 to one element. For each of `q` questions, take
the subarray from position `a` to `b` on its own: how many operations make it non-decreasing (each element at
least the one before it)? The questions are independent; the array never really changes.

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `x₁ … xₙ`.
- Next `q` lines: two integers `a` and `b`.

## Output

For each question, one line with the minimum number of operations.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ xᵢ ≤ 10⁹`
- `1 ≤ a ≤ b ≤ n`
