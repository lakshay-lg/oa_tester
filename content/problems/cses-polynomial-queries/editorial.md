## Approach

A segment tree with lazy propagation where the pending update of a node is an arithmetic progression:
"add `first + step · (i − l)` to position `i`" for the node's range `l … r`. Progressions added to the same
range combine by adding their `first`s and their `step`s.

- Applying `(f, d)` to a node of length `len`: `sum += f · len + d · len · (len − 1) / 2`, and add `f`, `d` to
  its pending values.
- Pushing to the children of `l … m … r`: the left child gets `(f, d)`, the right child gets
  `(f + d · (m + 1 − l), d)`.
- An update `a … b` reaching a node `l … r` that lies inside it applies `(l − a + 1, 1)`.

## Complexity

Time `O(n + q log n)`, space `O(n)`.

## Pitfalls

- The right child's progression starts later: forgetting the `d · (m + 1 − l)` offset gives wrong sums.
- A value grows by up to `2·10⁵` per update: about `4·10¹⁰` per value, `8·10¹⁵` per sum. 64-bit.
