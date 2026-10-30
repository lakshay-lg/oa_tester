A forest is an `n × n` map where each square is empty (`.`) or holds a tree (`*`). Rows and columns are
numbered from 1, starting at the top-left square. Answer `q` questions: how many trees lie inside a given
rectangle?

## Input

- Line 1: integers `n` and `q`.
- Next `n` lines: `n` characters each, the rows of the map.
- Next `q` lines: four integers `y₁ x₁ y₂ x₂`: the rectangle spans rows `y₁ … y₂` and columns `x₁ … x₂`.

## Output

For each question, one line with the number of trees.

## Constraints

- `1 ≤ n ≤ 1000`
- `1 ≤ q ≤ 2·10⁵`
- `1 ≤ y₁ ≤ y₂ ≤ n`
- `1 ≤ x₁ ≤ x₂ ≤ n`
