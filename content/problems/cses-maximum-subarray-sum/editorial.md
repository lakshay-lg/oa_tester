## Approach

Kadane's algorithm. Scan left to right keeping `cur`, the best sum of a subarray ending at the current
position: `cur = max(x, cur + x)`. The answer is the largest `cur` seen.

If the best subarray ending at `i − 1` has a negative sum, it only hurts to extend it, so start a new subarray
at `i`; otherwise extend it.

## Complexity

Time `O(n)`, extra space `O(1)`.

## Pitfalls

- Initialise the answer with the first element (or −∞), not 0: the subarray cannot be empty, and with all
  negative values the answer is negative.
- Sums reach 2·10⁵ · 10⁹ = 2·10¹⁴, past the 32-bit range.
- Trying all subarrays is `O(n²)`: too slow at n = 2·10⁵.
