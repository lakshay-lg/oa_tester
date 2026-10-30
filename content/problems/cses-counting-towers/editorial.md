## Approach

Build the tower one unit of height at a time and classify a partial tower by its top layer:

- `a[i]`: towers of height `i` whose top layer is covered by two separate blocks, one per column;
- `b[i]`: towers whose top layer is covered by one block spanning both columns.

Adding one unit of height:

- From a split top, each column's block either grows upwards or is closed with a new block on top: 4 ways to
  stay split. Or both are closed and one wide block starts: 1 way to become wide.
- From a wide top, the wide block grows or is closed under a new wide block: 2 ways to stay wide. Or it is
  closed under two separate blocks: 1 way to become split.

So `a[i + 1] = 4·a[i] + b[i]` and `b[i + 1] = a[i] + 2·b[i]`, with `a[1] = b[1] = 1`, and the answer is
`a[n] + b[n]`. Precompute both arrays up to the largest `n` once.

## Complexity

Time `O(max n + t)`, space `O(max n)`.

## Pitfalls

- Recomputing the recurrence for each test costs up to `t·n = 10⁸` steps: precompute once.
- Reduce modulo 10⁹ + 7 at every step; `4·a[i] + b[i]` fits in 64 bits.
