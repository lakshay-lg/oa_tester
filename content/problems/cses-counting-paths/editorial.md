## Approach

Root the tree at 1. Give every node a value `d`, and let the answer for `v` be the sum of `d` over `v`'s
subtree. A path `a`–`b` with lowest common ancestor `l` covers exactly the nodes whose subtree contains `a` or
`b` but that are not strictly above `l`. So add `+1` at `a` and at `b`, `−1` at `l` (it was counted twice) and
`−1` at `l`'s parent (so nothing above `l` counts the path).

Compute LCAs with binary lifting, then accumulate subtree sums bottom-up in reverse BFS order.

## Complexity

Time `O((n + m) log n)`, space `O(n log n)`.

## Pitfalls

- When `l` is the root it has no parent: skip that `−1` (or put it on a dummy node 0).
- A path with `a = b` covers just that node, and the formula handles it: `+2 − 1` at the node.
