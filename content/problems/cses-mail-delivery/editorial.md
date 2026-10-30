## Approach

This is an Euler circuit. It exists exactly when every crossing has even degree and all streets lie in the
component of crossing 1. Check the degrees first.

Hierholzer's algorithm builds it. Keep a stack, starting with crossing 1. Look at the top crossing `v`: if it
still has an unused street `v – u`, mark the street used and push `u`; otherwise pop `v` and append it to the
route. A per-crossing pointer skips used streets, so every street is looked at a constant number of times. If the
route ends up with fewer than `m + 1` crossings, some streets were not reachable: `IMPOSSIBLE`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Each street appears in two adjacency lists: mark it used by its index, not by its direction.
- Restarting the scan of a crossing's streets from the beginning every time makes the algorithm quadratic.
- The recursive version recurses as deep as the route is long (up to `m`); the reference uses a stack.
