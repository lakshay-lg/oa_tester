## Approach

After the first cut the two pieces are cut independently, so with `cuts[w][h]` the answer for a `w × h`
rectangle:

- `cuts[w][h] = 0` if `w = h`;
- otherwise `cuts[w][h] = 1 + min(cuts[i][h] + cuts[w − i][h], cuts[w][j] + cuts[w][h − j])` over all cut
  positions `1 ≤ i < w` and `1 ≤ j < h`.

Compute it for all `w ≤ a` and `h ≤ b` in increasing order. Cutting at `i` or at `w − i` gives the same pieces,
so `i ≤ w/2` and `j ≤ h/2` are enough.

## Complexity

Time `O(a·b·(a + b))`, about 6·10⁷ steps with the halving. Space `O(a·b)`.

## Pitfalls

- Cutting off the largest possible square each time is not optimal: a 5 × 6 rectangle needs only 4 cuts
  (into 2 × 6 and 3 × 6, then 2 + 1 more), while the greedy needs 5.
- Plain recursion without memoization repeats the same subproblems exponentially often.
