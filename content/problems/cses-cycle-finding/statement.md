Given a directed graph with edge lengths (which may be negative), decide whether it contains a **negative cycle**,
and if so, show one.

## Input

- Line 1: integers `n` and `m`, the numbers of nodes and edges.
- Next `m` lines: three integers `a`, `b` and `c`: an edge from node `a` to node `b` of length `c`.

## Output

`NO` if there is no negative cycle. Otherwise `YES`, and on the next line the nodes of a negative cycle in order,
with the first node repeated at the end. Any negative cycle is accepted.

## Constraints

- `1 ≤ n ≤ 2500`
- `1 ≤ m ≤ 5000`
- `1 ≤ a, b ≤ n`
- `−10⁹ ≤ c ≤ 10⁹`
