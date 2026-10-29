## Approach

Index the remaining children `0 … r − 1` in circle order, starting from child 1. If the count starts at index
`p`, it skips `k` children, so it removes index `(p + k) mod r`. After the removal the next child takes over that
index, so the next count starts at the same `p` (taken modulo the new size `r − 1`).

What remains is "find the `j`-th child still present, then delete it". A Fenwick tree over positions `1 … n`
holding 1 for present children does both in `O(log n)`: binary lifting walks down the tree to the position whose
prefix sum reaches `j + 1`.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- `k` is up to 10⁹: reduce with `mod r` instead of stepping.
- Simulating with a list and `erase` is `O(n²)` (4·10¹⁰ element moves at the maximum).
- An order-statistics tree (`__gnu_pbds`) is the GCC shortcut, but the browser compiler does not have it; the
  Fenwick tree is portable.
