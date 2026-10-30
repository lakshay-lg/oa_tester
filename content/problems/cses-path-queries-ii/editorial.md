## Approach

Heavy-light decomposition. Root the tree at 1 and compute subtree sizes. Each node's heavy child is its child
with the largest subtree; following heavy children from a node that is not itself a heavy child forms a
chain. Number the nodes chain by chain so each chain is a contiguous block of positions, and remember each
node's chain head.

Moving from a node to its chain head and then to the head's parent at least doubles the subtree size, so
any path from a node to the root crosses `O(log n)` chains.

Keep the values in a max segment tree by position. For a question `(a, b)`: while `a` and `b` are on different
chains, take the one whose head is deeper, add the maximum over `head … node` to the answer and jump to the
head's parent. Once they share a chain, add the block between them.

## Complexity

Time `O(n + q log² n)`, space `O(n)`.

## Pitfalls

- Always lift the node whose chain head is deeper, not the deeper node.
- Sizes, heavy children and the chain layout can all be computed without recursion (BFS order, then chains
  walked in that order), which matters for trees `2·10⁵` deep.
