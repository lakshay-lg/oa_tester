## Approach

Run a breadth-first search from `A`. BFS reaches squares in order of distance, so the first time it reaches a
square is along a shortest path to it. Store, for each square, the move (`L`, `R`, `U` or `D`) used to enter it.

If `B` is never reached, print `NO`. Otherwise follow the stored moves backwards from `B` (each one tells which
square you came from) until you are back at `A`, and print the collected letters in reverse order.

## Complexity

Time `O(n·m)`, space `O(n·m)`.

## Pitfalls

- Depth-first search finds a path, but not necessarily a shortest one.
- Build the path by appending and reversing at the end; prepending letters one by one is quadratic, and paths
  reach about 5·10⁵ moves in winding mazes.
