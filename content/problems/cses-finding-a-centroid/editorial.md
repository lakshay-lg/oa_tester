## Approach

Root the tree at 1 and compute subtree sizes (reverse BFS order). Walk from the root: if the current node has
a child whose subtree has more than `n/2` nodes, move to that child (at most one child can be that large).
The part left above always has `n − size(child) < n/2` nodes, so when no child is too large, the current node
is a centroid.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- The part above a node also counts: checking only its children is enough here because the walk only goes
  down into a subtree with more than half of the nodes.
- With `n = 1` the answer is node 1.
