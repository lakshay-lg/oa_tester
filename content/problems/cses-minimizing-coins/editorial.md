## Approach

Let `best[s]` be the fewest coins with total exactly `s`. The last coin of an optimal payment is some coin `c`,
and the coins before it pay `s − c` optimally, so

`best[s] = 1 + min(best[s − c])` over the coins `c ≤ s`, with `best[0] = 0`.

Sums that cannot be paid keep the value "infinity". Print `best[x]`, or `-1` if it is still infinite.

## Complexity

Time `O(n·x)`, up to 10⁸ simple steps. Space `O(x)`.

## Pitfalls

- Greedy by the largest coin is wrong for coin sets like 1, 3, 4.
- Pick an "infinity" that does not overflow when 1 is added to it.
- Coins larger than `x` are never used; make sure they do not index below 0.
