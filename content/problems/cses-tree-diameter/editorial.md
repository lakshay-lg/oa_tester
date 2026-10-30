## Approach

Two breadth-first searches. From any node, the farthest node `a` is an endpoint of some longest path (if a
longer path avoided `a`, combining it with the path to `a` would contradict `a` being farthest). So run a BFS
from node 1 to find `a`, then a BFS from `a`; the largest distance found is the diameter.

A DP that keeps the two deepest branches below each node also works.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- With `n = 1` the answer is 0.
- The diameter counts edges, not nodes.
