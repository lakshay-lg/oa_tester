## Approach

Flatten the tree with a DFS preorder: `tin[v]` is `v`'s position, and `v`'s subtree occupies positions
`tin[v] … tin[v] + size(v) − 1`. Store the value of `v` at `tin[v]` in a Fenwick tree. A change adds
`x − value[s]` at `tin[s]`; a question is a range sum over the subtree's block.

The preorder can be made without recursion: pop a node from a stack, give it the next position, push its
children.

## Complexity

Time `O((n + q) log n)`, space `O(n)`.

## Pitfalls

- Sums reach `2·10¹⁴`: 64-bit.
- Keep the current values to turn an assignment into an addition.
