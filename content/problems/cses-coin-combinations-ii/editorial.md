## Approach

Count each multiset of coins once by deciding the coins value by value. Keep `ways[s]`, the number of ways to pay
`s` with the values handled so far (at first only `ways[0] = 1`). To add the value `c`, run
`ways[s] += ways[s − c]` for `s = c, c + 1, …, x`. Going upwards, `ways[s − c]` already includes combinations
that use `c`, so any number of copies is allowed.

## Complexity

Time `O(n·x)`, up to 10⁸ additions. Space `O(x)`.

## Pitfalls

- Swapping the loops (sums outside, coins inside) counts ordered sequences instead: that is Coin
  Combinations I.
- Going downwards over `s` would allow each value at most once (the 0/1 knapsack).
