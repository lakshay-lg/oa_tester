## Approach

All paths have the same length, and their `k`-th letter comes from the anti-diagonal `i + j = k`. Comparing
letter by letter, the best path must have the smallest possible first letter, then the smallest possible second
letter among the paths that achieve that, and so on.

Keep `cur`, the cells of diagonal `k` that can be reached while spelling the best prefix. For diagonal `k + 1`,
collect the right and down neighbours of the cells in `cur` (each cell once), find the smallest letter among
them, append it to the answer, and let `cur` be the neighbours holding that letter.

## Complexity

Time `O(n²)`: a diagonal has at most `n` cells, each looked at a constant number of times. Space `O(n²)` for the
grid.

## Pitfalls

- Choosing only between the two neighbours of a single cell fails on ties: when right and down hold the same
  letter, either may lead to the better string, so keep both.
- Add each cell to the next set once (mark it); otherwise, on a grid of equal letters, duplicates multiply on
  every diagonal.
- Storing the best whole string for every cell takes `O(n³)` time and memory.
