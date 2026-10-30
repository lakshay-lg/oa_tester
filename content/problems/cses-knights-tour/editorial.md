## Approach

Depth-first search over moves, ordered by Warnsdorff's rule: from the current square, try the unvisited squares a
knight's move away in increasing order of how many unvisited squares they can reach next. Squares with few exits
get visited early, before they become unreachable. With this ordering the search almost never needs to backtrack,
and the backtracking guarantees a tour even when the rule's ties go badly.

Record the move number on each square as you go, and print the board when move 64 is placed.

## Complexity

In practice about `64 · 8` steps per tour. Space `O(64)`.

## Pitfalls

- `x` is the column and `y` the row: the sample starts at column 2 of row 1.
- Plain backtracking in a fixed move order may run for hours on some starting squares.
- Unmark a square when backtracking out of it.
