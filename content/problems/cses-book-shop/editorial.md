## Approach

This is the 0/1 knapsack. Keep `best[c]`, the most pages for a budget of `c` using the books processed so far
(all 0 at the start). For each book `(h, s)`, update `best[c] = max(best[c], best[c − h] + s)` for `c` from `x`
**down** to `h`. Going downwards, `best[c − h]` does not include the current book yet, so it is bought at most
once. The answer is `best[x]`.

## Complexity

Time `O(n·x)`, up to 10⁸ steps. Space `O(x)`.

## Pitfalls

- An upward loop over `c` lets the same book be bought again and again (the unbounded knapsack).
- A full `n × x` table of `int` takes 400 MB: keep one row.
- Greedy by pages per price is not optimal.
