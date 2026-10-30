## Approach

Keep a window `[l, r]` and its sum. For each right end `r`: add `aᵣ`, then while the sum is greater than `x`,
remove `a_l` and move `l` right. If the sum now equals `x`, count one subarray.

Because every value is positive, a window whose sum is too big stays too big when it grows, so `l` never moves
back and every element enters and leaves the window once.

## Complexity

Time `O(n)`, space `O(1)` besides the input.

## Pitfalls

- The window only works because all values are positive. With negative values (Subarray Sums II) count prefix
  sums in a map instead.
- Checking every pair of ends is `O(n²)`, 2·10¹⁰ at the maximum.
