## Approach

A Fenwick tree over the array: cell `i` stores the sum of the `i & −i` values ending at `i`. Adding `d` at
position `k` updates the cells `k, k + (k & −k), …`; a prefix sum walks `i, i − (i & −i), …`. Both are
`O(log n)`.

An assignment `xₖ = u` is an addition of `u − xₖ` (keep the current array). A question is
`prefix(b) − prefix(a − 1)`.

## Complexity

Time `O((n + q) log n)` (the tree can even be built in `O(n)`), space `O(n)`.

## Pitfalls

- Adding `u` instead of `u − xₖ` treats the update as an increase.
- 64-bit sums and tree cells.
