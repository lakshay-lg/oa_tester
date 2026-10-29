You get `n` different ranges `[x, y]`. Range `[a, b]` **contains** range `[c, d]` when `a ≤ c` and `d ≤ b`.
For every range, count how many **other** ranges it contains and how many other ranges contain it.

## Input

- Line 1: the integer `n`.
- Next `n` lines: two integers `x` and `y`, a range `[x, y]`. No range appears twice.

## Output

Two lines of `n` integers each, in input order:

1. For each range, the number of other ranges it contains.
2. For each range, the number of other ranges that contain it.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ x < y ≤ 10⁹`
