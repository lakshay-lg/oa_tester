A city has `n` crossings and `m` two-way streets, and the post office is at crossing `1`. Plan a route that starts
and ends at the post office and goes along **every street exactly once**.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a street between crossings `a` and `b`.

No street joins a crossing to itself, and no two streets join the same pair of crossings.

## Output

The crossings of the route in order (`m + 1` numbers, starting and ending with `1`). Any valid route is accepted.
If there is none, print `IMPOSSIBLE`.

## Constraints

- `2 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
