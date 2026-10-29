## Approach

**O(n²) DP first.** Let `dp[i]` be the length of the longest increasing subsequence ending at index `i`. Every such subsequence is some shorter one ending at `j < i` with `nums[j] < nums[i]`, extended by `nums[i]`:

`dp[i] = 1 + max(dp[j] for j < i with nums[j] < nums[i])`, or 1 if there is no such `j`.

The answer is the largest `dp[i]`. This is correct but does about n²/2 comparisons: 5·10⁹ at n = 10⁵.

**O(n log n) with a list of tails.** Keep `tails`, where `tails[L]` is the smallest value that can end an increasing subsequence of length `L + 1` among the elements seen so far.

1. `tails` is strictly increasing: a subsequence of length `L + 2` contains one of length `L + 1` that ends on a smaller value.
2. For each `x`, find the first position whose value is `≥ x` (binary search). If there is none, `x` extends the longest subsequence: append it. Otherwise `x` ends a subsequence of that length with a smaller (or equal) value: overwrite the entry.
3. After the last element, the length of `tails` is the answer.

Example: for `[10, 9, 2, 5, 3, 7, 101, 18]` the list goes `[10]`, `[9]`, `[2]`, `[2, 5]`, `[2, 3]`, `[2, 3, 7]`, `[2, 3, 7, 101]`, `[2, 3, 7, 18]`: length 4.

## Complexity

Time `O(n log n)`: one binary search per element. Space `O(n)` for `tails`.

## Pitfalls

- **Strictly increasing.** Search for the first value `≥ x` (`lower_bound`, `bisect_left`). Using the first value `> x` (`upper_bound`, `bisect_right`) computes the longest *non-decreasing* subsequence, which is wrong on `[7, 7, 7]` (answer 1, not 3).
- **`tails` is not a subsequence.** For `[3, 4, 5, 1, 2]` it ends as `[1, 2, 5]`, which does not appear in that order. Only its length is meaningful. Reconstructing an actual subsequence needs parent pointers.
- **The O(n²) DP times out here.** It is the right first idea and fine for n in the low thousands, but 10⁵ elements need the binary-search version.
- Greedily starting from the first element fails: in `[4, 10, 4, 3, 8, 9]` taking `4, 10` gives 2, but `4, 8, 9` gives 3.
