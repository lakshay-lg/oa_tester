## What it is really asking

Two adjacent segments cannot both be peaks, so the specials sit at least two apart among indices `1` to `n−2`. That caps the count at `⌊(n−1)/2⌋`, and with unlimited increases you can always hit that cap. The real problem is choosing **which** indices to make peaks so the total raise is smallest.

## Approach

1. Only ever raise the chosen peaks; raising a neighbour only makes things harder. The cost to make `i` a peak is `c(i) = max(0, max(a[i−1], a[i+1]) + 1 − a[i])`. Peaks two apart share a neighbour, but that neighbour is never raised, so these costs are independent.
2. **n odd:** there are `n−2` (odd) usable slots and `(n−1)/2` peaks, so the positions are forced: `1, 3, 5, …, n−2`. Sum their costs.
3. **n even:** there are `2m` usable slots (`m = (n−2)/2`) and `m` peaks. Exactly one extra gap fits somewhere, so every optimal layout is "odd indices on the left, then even indices on the right". The first `k` peaks are `1, 3, …, 2k−1` and the remaining `m−k` are `2k+2, …, n−2`.
4. Build `pre[k]` = cost of the first `k` odd slots from the left and `suf[j]` = cost of the last `j` slots counted `n−2, n−4, …` from the right. The answer is `min over k of pre[k] + suf[m−k]`.

On the first example, the costs at indices 1 to 4 are 4, 2, 1, 1. The choices {1,3} = 5, {1,4} = 5, {2,4} = 3, so the answer is 3.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- The goal is lexicographic: maximise the count first, then minimise cost. Skipping an expensive peak to save money is not allowed.
- When `n` is even, the peak positions are not forced. You get exactly one place where the gap between peaks widens, and you have to try every place.
- Costs reach about 10⁹ per peak times 10⁵ peaks, so use 64-bit sums.
