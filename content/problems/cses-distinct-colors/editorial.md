## Approach

Number the nodes in DFS preorder (iteratively, with a stack). The subtree of `v` is the block of positions
`tin[v] … tin[v] + size(v) − 1`, so each node asks for the number of distinct colors in one range of the
preorder color array.

Answer the `n` ranges offline, grouped by their right end. Sweep positions `p = 1 … n`: move the mark of the
color at `p` from its previous position to `p` in a Fenwick tree (−1 there, +1 here); then every range ending
at `p` gets the tree's sum over its block. Colors are compressed by sorting first.

Small-to-large merging (keep each node's color set, always pour the smaller set into the larger) is the other
classic solution, `O(n log² n)`.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Merging every child's set into the parent's without the small-to-large rule is `O(n²)` on a path.
- A recursive DFS goes as deep as the tree.
