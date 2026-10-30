## Approach

A monster that can reach a square at time `t` can also be there at any later time, because it can wait in
place. So a square is safe to step onto at time `t` exactly when `t` is smaller than the earliest time any
monster can reach it.

1. Breadth-first search from all monsters at once gives `monster[s]`, the earliest arrival of any monster on
   every square `s`.
2. Breadth-first search from `A` enters a square `s` at time `t` only if `t < monster[s]`. The first boundary
   square it reaches is an escape; record the move into every square to rebuild the path. If `A` itself is on
   the boundary, the path is empty.

If the search ends without reaching the boundary, print `NO`.

## Complexity

Time `O(n·m)`, space `O(n·m)`.

## Pitfalls

- Use `<`, not `≤`: arriving at the same time as a monster is a collision.
- One BFS per monster is too slow with many monsters; start one BFS from all of them.
- The start square may already be on the boundary: answer `YES` with 0 steps.
