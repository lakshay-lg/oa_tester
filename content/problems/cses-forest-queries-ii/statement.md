A forest is an `n × n` map where each square is empty (`.`) or holds a tree (`*`), rows and columns numbered
from 1 at the top-left. Process `q` queries: switch one square between empty and tree, or count the trees
inside a rectangle.

## Input

- Line 1: integers `n` and `q`.
- Next `n` lines: `n` characters each, the rows of the map.
- Next `q` lines: either `1 y x` (switch the square in row `y`, column `x`) or `2 y₁ x₁ y₂ x₂` (count the trees
  in rows `y₁ … y₂` and columns `x₁ … x₂`).

## Output

For each query of the second kind, one line with the number of trees.

## Constraints

- `1 ≤ n ≤ 1000`
- `1 ≤ q ≤ 2·10⁵`
- `1 ≤ y, x ≤ n`
- `1 ≤ y₁ ≤ y₂ ≤ n`
- `1 ≤ x₁ ≤ x₂ ≤ n`
