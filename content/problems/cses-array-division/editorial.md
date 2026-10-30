## Approach

Fix a limit `S ≥ max xᵢ`. The greedy that adds elements to the current part until the next one would push it
over `S` uses the fewest parts possible: every part of any valid split ends no later than the greedy's part
with the same number. If the greedy needs at most `k` parts, split parts further until there are exactly `k`
(single elements fit, and `k ≤ n`).

A larger `S` never needs more parts, so binary search the smallest feasible `S` in `[max xᵢ, Σ xᵢ]`.

## Complexity

Time `O(n log S)` with `S = Σ xᵢ ≤ 2·10¹⁴`: about 48 passes over the array. Space `O(n)`.

## Pitfalls

- Sums reach 2·10¹⁴: 64-bit for the bounds and the running part sum.
- Start the search at `max xᵢ`, not 0 or 1: below it some single element fits in no part, and the greedy's
  count is meaningless.
- A DP over the split points is `O(n²k)`, far too slow.
