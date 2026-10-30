## Approach

Maximum flow, with Dinic's algorithm:

1. BFS from computer 1 over arcs with remaining capacity gives every computer a level (its distance).
2. Repeatedly push flow along paths that go up one level per arc (a DFS that remembers, per computer, which arc
   to try next), until no such path is left: a blocking flow.
3. Repeat until computer `n` is unreachable in the residual network.

Every arc has a reverse arc that gains capacity when flow is pushed, so later paths can reroute earlier flow. By
the max-flow min-cut theorem, the flow is maximal when no path is left.

## Complexity

Time `O(n²·m)` in the worst case, far less in practice. Space `O(n + m)`.

## Pitfalls

- The answer reaches 10¹²: 64-bit capacities and flow.
- Forgetting the reverse arcs gives a flow that is only maximal for one choice of paths.
- Plain DFS augmentation (Ford–Fulkerson) can take a number of rounds proportional to the capacities.
