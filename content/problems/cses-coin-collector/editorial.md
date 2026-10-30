## Approach

Within a strongly connected component every room can be visited, and you can still leave by any tunnel out of it,
so a route collects whole components. Contract every component into one node worth the sum of its coins; the
resulting graph of components has no cycles.

The answer is the most valuable path in that DAG. With Kosaraju, components come out in topological order, so go
through them backwards: `best[c] = coins[c] + max(0, best[d])` over the tunnels from `c` to another component `d`.
The answer is the largest `best[c]`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Sums reach 10¹⁴: 64-bit.
- Tunnels inside a component must not be used as DAG edges (they would point back to the component itself).
- The best route may start anywhere, not only in room 1.
