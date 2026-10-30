## Approach

Let `a`–`b` be a diameter. For every node `v`, the farthest node from `v` can be taken to be `a` or `b`: if
some `x` were strictly farther from `v` than both, the path from `x` through `v` to the farther of `a`, `b`
would be longer than the diameter.

So: BFS from node 1 gives `a` (the farthest node), BFS from `a` gives `dist_a` and `b`, BFS from `b` gives
`dist_b`. Print `max(dist_a(v), dist_b(v))`.

Rerooting DP (the two deepest branches below each node, plus the best path going up) is the general method.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- With `n = 1` the single answer is 0.
