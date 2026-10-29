## Approach

Sort the ranges by `x` ascending, `y` descending on ties (sorting `(x, −y, index)` tuples does both). A range
containing range `i` must have `x ≤ xᵢ` and `y ≥ yᵢ`; with this order those are exactly the **earlier** ranges
with `y ≥ yᵢ`. Likewise the ranges inside `i` are the **later** ranges with `y ≤ yᵢ`.

Compress the right ends to `1 … m` and keep a Fenwick tree of counts:

- Forward sweep: `containedBy[i] = (inserted so far) − (inserted with y < yᵢ)`, then insert `yᵢ`.
- Backward sweep (fresh tree): `contains[i] = inserted with y ≤ yᵢ`, then insert `yᵢ`.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Keep the tie-break: with equal left ends the longer range must come first.
- Right ends reach 10⁹: compress them (sort and binary search) before using them as tree indices.
- Pairwise checks are `O(n²)`: 4·10¹⁰ at the maximum.
