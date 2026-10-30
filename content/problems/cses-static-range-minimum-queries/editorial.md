## Approach

Build a sparse table: `m[j][i]` is the minimum of the `2ʲ` values starting at position `i`, with
`m[j][i] = min(m[j−1][i], m[j−1][i + 2ʲ⁻¹])`. For a range of length `len`, take `j = ⌊log₂ len⌋`; the blocks
starting at `a` and ending at `b` cover the range, so the answer is `min(m[j][a], m[j][b − 2ʲ + 1])`.

A segment tree also works, with `O(log n)` per question.

## Complexity

Time `O(n log n + q)`, space `O(n log n)` (18 rows of `2·10⁵` values).

## Pitfalls

- Compute `⌊log₂ len⌋` with `__builtin_clz` or a table, not with floating-point `log2`.
- The two blocks may overlap; that is fine for a minimum (it would not be for a sum).
