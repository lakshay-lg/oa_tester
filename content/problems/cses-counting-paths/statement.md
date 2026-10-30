You get a tree with `n` nodes and `m` paths, each given by its two end nodes. For every node, count how many of
the paths pass through it (including paths that start or end there).

## Input

- Line 1: integers `n` and `m`.
- Next `n − 1` lines: two integers, an edge.
- Next `m` lines: two integers `a` and `b`: a path between nodes `a` and `b` (possibly `a = b`).

## Output

One line with `n` integers: the count for nodes `1 … n`.

## Constraints

- `1 ≤ n, m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
