## Approach

Union-find with component sizes. Start with `n` components of size 1. For each road `(a, b)`, find the roots of
`a` and `b`; if they differ, attach the smaller tree to the larger, add the sizes, decrease the component count,
and update the maximum with the new size. A road inside one component changes nothing. Print the count and the
maximum after every road.

## Complexity

Time `O((n + m) α(n))`, practically linear. Space `O(n)`.

## Pitfalls

- Without union by size (or rank), chains of roads like `1–2, 2–3, …` build deep trees, and a recursive `find`
  can then recurse very deep.
- A road between two cities that are already connected changes nothing, but still prints a line.
