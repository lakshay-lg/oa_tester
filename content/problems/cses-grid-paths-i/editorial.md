## Approach

Let `paths[i][j]` be the number of valid paths from the top-left cell to `(i, j)`. The last move into a free
cell comes from above or from the left, so `paths[i][j] = paths[i − 1][j] + paths[i][j − 1]` (a missing
neighbour counts 0), and a trap gets 0. The start gets 1 when it is free. Fill row by row and print the
bottom-right value.

## Complexity

Time `O(n²)`. Space `O(n)` keeping one row (the grid itself takes `O(n²)` to read).

## Pitfalls

- A trap on the top-left (or bottom-right) cell makes the answer 0: do not set the start to 1 blindly.
- Reduce modulo 10⁹ + 7: on a free grid the count is `C(2n − 2, n − 1)`, far beyond 64 bits.
