## Approach

Count paths in a graph without cycles by dynamic programming in topological order (Kahn's algorithm). Let
`ways[v]` be the number of ways to reach `v` from level 1, with `ways[1] = 1`. When level `v` comes up in the
order, every way to reach `v` is already counted, so add `ways[v]` to `ways[u]` for each teleporter `v → u`.
The answer is `ways[n]`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Process levels in topological order; level numbers say nothing about the order.
- Parallel teleporters are different ways: each one adds `ways[v]`.
- A recursive count with memoization works too; this site's tests keep paths short enough for its recursion.
