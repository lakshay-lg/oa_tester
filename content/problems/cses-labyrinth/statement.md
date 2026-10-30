A labyrinth is an `n × m` grid of floor (`.`) and wall (`#`) squares, with one start square `A` and one end square
`B`. Find a **shortest** path from `A` to `B` that moves left, right, up or down and never enters a wall.

## Input

- Line 1: integers `n` and `m`.
- Next `n` lines: `m` characters each, among `.`, `#`, `A` and `B`. There is exactly one `A` and one `B`.

## Output

`YES` if a path exists, otherwise `NO`. If it exists, then also print:

- the length of a shortest path;
- the path itself, as a string of the letters `L`, `R`, `U` and `D`. If several shortest paths exist, print any
  of them.

## Constraints

- `1 ≤ n, m ≤ 1000`
