You and some monsters are in a labyrinth, an `n × m` grid of floor and wall squares. Every time you take a step
(left, right, up or down), each monster may also take one step, at the same time. You want to reach any
**boundary square** of the grid without ever being on the same square as a monster.

The monsters know your plan in advance, so the plan must be safe whatever they do. Find such a plan, or report
that none exists.

## Input

- Line 1: integers `n` and `m`.
- Next `n` lines: `m` characters each: `.` (floor), `#` (wall), `A` (your start) or `M` (a monster). There is
  exactly one `A`.

## Output

`YES` if you can escape, otherwise `NO`. If you can, then also print the number of steps and the steps
themselves as a string of `L`, `R`, `U` and `D`. Any safe path with at most `n·m` steps is accepted.

## Constraints

- `1 ≤ n, m ≤ 1000`
