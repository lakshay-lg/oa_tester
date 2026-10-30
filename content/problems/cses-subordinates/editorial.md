## Approach

The subordinates of `v` are its subtree minus `v`, and subtree sizes add up from the leaves:
`size(v) = 1 + Σ size(c)` over `v`'s direct reports `c`.

Build the lists of direct reports, list the employees in BFS order from the director (every boss before their
reports), then walk that order backwards adding `size(v)` to the boss's size. Print `size(v) − 1`.

A recursive DFS does the same, but on a chain of `2·10⁵` employees it recurses that deep; the BFS order avoids
recursion entirely.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- Bosses are not necessarily numbered below their reports, so a single loop from `n` down to 2 is not
  enough in general.
