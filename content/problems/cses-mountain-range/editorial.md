## Approach

Let `L(i)` and `R(i)` be the nearest positions to the left and to the right of `i` with height `≥ hᵢ` (or the
ends of the row). Every mountain strictly between them, other than `i`, is lower than `hᵢ`, and so is everything
between it and `i`: these are exactly the mountains reachable from `i` in one glide.

Let `best(i)` be the longest route starting at `i`. A glide always goes down, so `best(i) = 1 + max best(j)` over
`j` in `(L(i), R(i))`, `j ≠ i` (just 1 if there is none). Handle the mountains in increasing height: when `i` is
handled, every mountain in its range is lower and already done. Two mountains of equal height never lie in each
other's ranges, so their order does not matter.

`L` and `R` come from a monotonic stack in `O(n)`. For the range maximum, keep a segment tree where `best(i)` is
stored at position `i` once computed.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- An equal mountain blocks a glide: the boundaries use `≥`, not `>`.
- Routes change direction, like 20 → 17 → 15 in the example, so one pass in a single direction is not enough.
- Trying every next mountain from every mountain is `O(n²)`.
