You get `n` different ranges `[x, y]`. Range `[a, b]` **contains** range `[c, d]` when `a ≤ c` and `d ≤ b`.
For every range, determine whether it contains some other range, and whether some other range contains it.

## Input

- Line 1: the integer `n`.
- Next `n` lines: two integers `x` and `y`, a range `[x, y]`. No range appears twice.

## Output

Two lines of `n` values each, in input order:

1. `1` if the range contains another range, otherwise `0`.
2. `1` if another range contains the range, otherwise `0`.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ x < y ≤ 10⁹`
