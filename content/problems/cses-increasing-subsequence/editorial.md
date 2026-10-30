## Approach

Keep `tails[k]`, the smallest value that ends an increasing subsequence of length `k + 1` among the elements
seen so far. It is strictly increasing in `k`. For each new value `x`:

- if every tail is smaller than `x`, `x` extends the longest subsequence: append it;
- otherwise replace the first tail that is `≥ x` (`lower_bound`): `x` ends a subsequence of that length with a
  smaller last value.

The answer is the final number of tails.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Strictly increasing means `lower_bound` (first tail `≥ x`). `upper_bound` lets equal values extend each
  other and finds the longest non-decreasing subsequence instead.
- `tails` is not itself a subsequence of the array; only its length means something.
- The O(n²) DP takes 2·10¹⁰ steps at the maximum.
