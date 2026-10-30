## Approach

Root the tree at node 1 and compute every node's parent and depth with a BFS. With binary lifting, the
lowest common ancestor `l` of `a` and `b` takes `O(log n)`, and the path `a → l → b` has
`depth(a) + depth(b) − 2 · depth(l)` edges.

## Complexity

Time `O((n + q) log n)`, space `O(n log n)`.

## Pitfalls

- Questions may ask about a node and itself (distance 0).
- A recursive DFS for the depths goes as deep as the tree; on a path of `2·10⁵` nodes use BFS or an explicit
  stack.
