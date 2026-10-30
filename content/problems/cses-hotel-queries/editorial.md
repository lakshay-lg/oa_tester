## Approach

A segment tree over the hotels storing the maximum free rooms in each node's range. For a group needing
`r`:

1. If the root's maximum is below `r`, print 0.
2. Otherwise start at the root and go to the left child if its maximum is at least `r`, else to the right
   child. The leaf you reach is the first hotel with enough rooms.
3. Subtract `r` at that leaf and recompute the maxima on the way up.

A power-of-two number of leaves (padding with 0) keeps the descent simple.

## Complexity

Time `O((n + m) log n)`, space `O(n)`.

## Pitfalls

- A group that fits nowhere changes nothing.
- "At least `r`" includes a hotel with exactly `r` free rooms.
