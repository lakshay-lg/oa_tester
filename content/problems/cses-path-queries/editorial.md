## Approach

Node `u`'s value is part of the root-path sum of exactly the nodes in `u`'s subtree. Flatten the tree with a
DFS preorder so every subtree is a block `tin[u] … tin[u] + size(u) − 1`, and keep a Fenwick tree over a
difference array: adding `d` to a block is `+d` at its start and `−d` just after it, and the current
root-path sum of `s` is the prefix sum up to `tin[s]`.

Start by adding every value to its node's block; a change adds `x − value[s]` to `s`'s block.

## Complexity

Time `O((n + q) log n)`, space `O(n)`.

## Pitfalls

- Sums along a path of up to `2·10⁵` nodes reach `2·10¹⁴`: 64-bit.
- Heavy-light decomposition also works but is much more code.
