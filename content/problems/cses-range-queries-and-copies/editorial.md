## Approach

A persistent segment tree for sums. Nodes are never modified: setting a value builds new copies of the
`O(log n)` nodes on the path from the root to that leaf, each pointing to one new child and one old child.
Everything else is shared between versions.

Keep `root[k]` for every array. A copy appends `root[k]` again (nothing else to copy); a set replaces
`root[k]` with the root of the new path; a sum is an ordinary range query from `root[k]`.

## Complexity

Time `O(n + q log n)`. Space `O(n + q log n)` nodes: about `4·10⁶` here.

## Pitfalls

- Changing nodes in place would also change every array that shares them.
- Sums reach `2·10¹⁴`: 64-bit.
