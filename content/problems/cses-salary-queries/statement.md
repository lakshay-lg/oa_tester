A company has `n` employees, numbered from 1, each with a salary. Process `q` queries: change one employee's
salary, or count the employees whose salary lies between `a` and `b` (inclusive).

## Input

- Line 1: integers `n` and `q`.
- Line 2: `n` integers `p₁ … pₙ`, the starting salaries.
- Next `q` lines: either `! k x` (employee `k` now earns `x`) or `? a b` (count the salaries in `a … b`).

## Output

For each `?` query, one line with the count.

## Constraints

- `1 ≤ n, q ≤ 2·10⁵`
- `1 ≤ pᵢ, x ≤ 10⁹`
- `1 ≤ k ≤ n`
- `1 ≤ a ≤ b ≤ 10⁹`
