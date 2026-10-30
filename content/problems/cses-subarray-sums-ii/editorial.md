## Approach

With prefix sums `P₀ = 0, Pᵢ = a₁ + … + aᵢ`, the subarray `aⱼ₊₁ … aᵢ` has sum `Pᵢ − Pⱼ`. Walk `i` from 1 to
`n` with a map from each prefix sum seen so far to how often it occurred (starting with `P₀ = 0` once). At
each `i`, add `count[Pᵢ − x]` to the answer, then increment `count[Pᵢ]`.

## Complexity

Time `O(n log n)` with `map` (`O(n)` on average with a hash map). Space `O(n)`.

## Pitfalls

- Put `P₀ = 0` in the map before starting, or subarrays that begin at position 1 are missed.
- Prefix sums reach 2·10¹⁴ in absolute value, and the answer reaches `n(n + 1)/2 ≈ 2·10¹⁰` (all zeros with
  `x = 0`): 64-bit for both.
- Two pointers do not work here: with negative values a window's sum is not monotone.
