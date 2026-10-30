## Approach

A round trip is a cycle in the graph. Run a depth-first search from every unvisited city, remembering each city's
parent in the DFS tree. When the search at city `v` meets a road to an already visited city `u` that is not
`v`'s parent, `u` is an ancestor of `v` still on the DFS stack: the tree path from `u` down to `v`, plus the road
`v – u`, is a cycle. It has at least three cities, because `u` is not `v`'s parent.

Collect the cycle by following parent links from `v` up to `u`. If no such road appears, the graph is a forest:
print `IMPOSSIBLE`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- The road back to the parent is not a cycle: skip it.
- The trip lists the start city twice, so `k` is the cycle length plus one.
- A recursive DFS recurses as deep as a component is large. This site's tests keep components small enough;
  the reference uses an explicit stack, which also works for CSES's largest tests.
