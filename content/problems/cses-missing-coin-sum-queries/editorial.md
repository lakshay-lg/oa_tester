## Approach

For a single multiset the greedy is classic: with the coins sorted and `r` the smallest unreachable sum so
far (initially 1), a coin `c ≤ r` makes every sum below `r + c` reachable; the first coin `c > r` stops the
process, and `r` is the answer.

Speed it up by levels: level `k` holds the coins with values in `[2ᵏ, 2ᵏ⁺¹)`, so there are 30 levels. Take
the levels in increasing order. If the smallest coin of level `k` in `a … b` is at most `r`, then **all**
coins of the level can be added: each is below `2ᵏ⁺¹ ≤ 2c ≤ r + c`, and `r` only grows. Otherwise that
smallest coin (and everything above) is larger than `r`, and `r` is the answer.

Per level, store that level's coins in position order with prefix sums and a sparse table for minimums,
plus, for every position `i`, how many coins of each level lie among the first `i` (to turn `a … b` into
an index range inside the level). Each level is then `O(1)` per question. The sparse tables together hold
at most `n log n` values because every coin belongs to one level.

## Complexity

Time `O(n log n + q log C)` with `C = 10⁹` (30 levels), space `O(n log C)`.

## Pitfalls

- Answers reach `2·10¹⁴ + 1`: 64-bit.
- Without a coin of value 1 in the range the answer is 1.
