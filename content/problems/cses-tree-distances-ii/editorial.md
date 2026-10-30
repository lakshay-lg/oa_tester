## Approach

Rerooting. Root the tree at 1 and compute subtree sizes (bottom-up in reverse BFS order). The answer for the
root is the sum of all depths. When the root moves from `p` to its child `c`, the `size(c)` nodes inside `c`'s
subtree get one step closer and the other `n − size(c)` get one step farther, so

`answer(c) = answer(p) + n − 2 · size(c)`,

filled in top-down in BFS order.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- On a path of `2·10⁵` nodes an end's sum is about `2·10¹⁰`: 64-bit.
