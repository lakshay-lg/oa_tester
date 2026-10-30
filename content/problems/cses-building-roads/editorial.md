## Approach

Find the connected components, with union-find over the roads or with a BFS/DFS from every unvisited city. With
`c` components, `c − 1` new roads are necessary (a road merges at most two components) and enough: take one city
from each component, `r₁, r₂, …, r_c`, and build the roads `rᵢ – rᵢ₊₁`.

## Complexity

Time `O(n + m)` (almost, with union-find). Space `O(n + m)`.

## Pitfalls

- Count components, not isolated cities.
- A recursive DFS can recurse as deep as the largest component. This site's tests keep components small enough
  for that; on CSES, larger components may need an iterative traversal or union-find.
