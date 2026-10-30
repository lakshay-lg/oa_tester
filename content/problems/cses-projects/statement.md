There are `n` projects. Project `i` runs from day `aᵢ` to day `bᵢ`, both included, and pays `pᵢ`. You can work on
at most one project on any day, and a project only pays if you work on it on all of its days.

What is the most money you can earn?

## Input

- Line 1: the integer `n`.
- Next `n` lines: three integers `a`, `b` and `p`: a project's first day, last day and reward.

## Output

One integer: the maximum total reward.

## Constraints

- `1 ≤ n ≤ 2·10⁵`
- `1 ≤ aᵢ ≤ bᵢ ≤ 10⁹`
- `1 ≤ pᵢ ≤ 10⁹`
