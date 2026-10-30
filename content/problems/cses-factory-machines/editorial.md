## Approach

Within `T` seconds machine `i` finishes `⌊T / kᵢ⌋` products, and the machines do not interfere, so `T` seconds
are enough exactly when `Σ ⌊T / kᵢ⌋ ≥ t`. This only gets easier as `T` grows, so binary search the smallest
such `T` between `1` and `min(k)·t` (the fastest machine alone makes `t` products in that time).

## Complexity

Time `O(n log C)` with `C = min(k)·t ≤ 10¹⁸`: about 60 passes over the array. Space `O(n)`.

## Pitfalls

- The upper bound reaches 10¹⁸, so the search runs over 64-bit integers.
- `Σ ⌊T / kᵢ⌋` itself can pass 64 bits (2·10⁵ fast machines and a large `T`): stop adding once it reaches `t`.
- Simulating product by product is `O(t log n)`, too slow for `t = 10⁹`.
