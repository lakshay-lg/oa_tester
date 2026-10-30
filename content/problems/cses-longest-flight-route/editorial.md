## Approach

In a graph without cycles, the longest route can be found by dynamic programming in topological order (Kahn's
algorithm). Let `best[v]` be the most cities on a route from 1 to `v` (0 if `v` is unreachable), with
`best[1] = 1`. Processing cities in topological order, every flight `v → u` from a reachable `v` gives
`best[u] = max(best[u], best[v] + 1)`; record the `v` that achieved the maximum.

If `best[n] = 0`, print `IMPOSSIBLE`. Otherwise follow the recorded links back from `n` to 1.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Only extend routes from cities reachable from 1. Starting every city at 1 would count routes that do not begin
  at city 1.
- BFS or Dijkstra-style relaxation does not find longest routes.
- A recursive DFS with memoization works too; this site's tests keep routes short enough for its recursion.
