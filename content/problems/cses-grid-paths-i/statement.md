An `n × n` grid has some cells blocked by traps. Count the paths from the top-left cell to the bottom-right cell
that move only **right or down** and never enter a trap. If either corner is a trap, there are no paths.

Print the count modulo `10⁹ + 7`.

## Input

- Line 1: the integer `n`.
- Next `n` lines: `n` characters each, `.` for a free cell and `*` for a trap.

## Output

One integer: the number of paths modulo `10⁹ + 7`.

## Constraints

- `1 ≤ n ≤ 1000`
