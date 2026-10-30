## Approach

In one subarray, the cheapest result raises every element to the running maximum of the subarray up to
it, so the answer is `Σ maxₐ…ᵢ − Σ xᵢ` over `i = a … b`. The second sum comes from prefix sums.

For the first, look at the running maximum from `a`: it is `xₐ` until `next[a]`, the first later position
with a strictly larger value, then `x_next[a]` until the next one, and so on. Step `i` of this staircase
covers positions `i … next[i] − 1` and contributes `xᵢ · (next[i] − i)`.

1. Compute `next[]` with a monotonic stack (right to left, popping values `≤ xᵢ`), with `n + 1` as "none".
2. Binary lifting: `up[j][i]` is where `2ʲ` staircase steps from `i` lead, and `cost[j][i]` is what those
   steps contribute.
3. For a question, from `v = a` take every block whose positions stay inside the range
   (`up[j][v] ≤ b + 1`), adding its cost; then add the partial step `x_v · (b − v + 1)` if `v ≤ b`.

Offline solutions (questions sorted by `a`, a segment tree with range assignment) work too.

## Complexity

Time `O((n + q) log n)`, space `O(n log n)`.

## Pitfalls

- Answers reach about `2·10¹⁴` (a large value followed by many small ones): 64-bit.
- Equal values do not start a new step: pop on `≤`, keep `next[i]` strictly larger.
