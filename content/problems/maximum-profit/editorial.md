## What it is really asking

The multiplier only grows when a new category appears, and it tops out at `k`, the number of distinct categories. Every item that is not the first of its category can wait until all categories have appeared and earn the full `k`. So the only real choice is which item "opens" each category, and in what order the openers are sold.

## Approach

1. For each category, the opener should be its cheapest item, since openers get the smaller multipliers. Swapping a pricier item into the opener slot moves value from multiplier `k` down to something smaller.
2. Sort the `k` openers by price ascending and sell them first. The `j`-th opener earns `price × j`. By the rearrangement inequality, pairing small prices with small multipliers is optimal.
3. Sell everything else afterwards, each earning `price × k`. That is just `(total price − opener prices) × k`.

On the example the openers are 1 (category 1), 2 (category 3) and 4 (category 2), giving 1·1 + 2·2 + 4·3 = 17. The leftover item is 4, earning 4·3 = 12. Total 29.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Sorting all items by price and selling cheapest first is close but wrong: two cheap items from the same category would waste a low multiplier on a non-opener.
- Categories go up to 10⁹; group them with a hash map or by sorting, not an array.
- The total can reach about 5·10¹⁸, which fits in signed 64-bit but not much else. Keep every product in `long long`.
