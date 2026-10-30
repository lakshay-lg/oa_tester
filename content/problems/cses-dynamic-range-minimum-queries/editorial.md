## Approach

A segment tree. In the bottom-up form, leaves `n … 2n − 1` hold the values and node `i` holds
`min(tree[2i], tree[2i + 1])`. An update rewrites a leaf and then its ancestors. A question walks two
pointers `l = a − 1 + n` and `r = b + n` up the tree, taking a node whenever a pointer is a right child
(for `l`) or sits just past a left child (for `r`).

## Complexity

Time `O(n + q log n)`, space `O(n)`.

## Pitfalls

- After an update the minimum can go up, so you cannot just keep `min(old, new)`.
- Start the answer at a value above `10⁹` (`INT_MAX`), not 0.
