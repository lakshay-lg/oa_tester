## Approach

Write an answer as positions `p < q < j < k` and split it into the pair `(p, q)` and the pair `(j, k)`. Scan `j`
from left to right while a hash map holds the sums of all pairs entirely to the left of `j`:

1. For each `k > j`, look up `x − aⱼ − aₖ`. A hit `(p, q)` has `q < j`, so all four positions differ: print
   them.
2. Then add every pair `(i, j)` with `i < j` to the map.

Each pair is inserted once and used once as `(j, k)`: `O(n²)` map operations in total.

## Complexity

Time `O(n²)` on average with a hash map (`O(n² log n)` with an ordered map). Space `O(n²)` for the pair sums.

## Pitfalls

- Sums reach 4·10⁹: use 64-bit integers.
- Filling the map with all pairs first can match two pairs that share a position, like `(1, 2)` with `(2, 5)`.
  Building it only from pairs left of `j` makes that impossible.
- Fixing three positions and looking up the fourth is `O(n³)`, about 1.7·10⁸ lookups: too slow.
