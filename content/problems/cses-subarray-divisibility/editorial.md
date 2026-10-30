## Approach

With prefix sums `P₀ = 0, Pᵢ = a₁ + … + aᵢ`, the subarray `aⱼ₊₁ … aᵢ` has sum `Pᵢ − Pⱼ`, which is divisible by
`n` exactly when `Pᵢ ≡ Pⱼ (mod n)`. So count how many of `P₀ … Pₙ` fall into each remainder `0 … n − 1`; a
remainder shared by `c` prefix sums contributes `c(c − 1)/2` subarrays.

Only remainders matter, so keep the running sum reduced modulo `n`.

## Complexity

Time `O(n)`, space `O(n)` for the counts.

## Pitfalls

- `%` of a negative number is negative in C++: normalize with `((s % n) + n) % n`, or `−1` and `n − 1` end up
  in different buckets (or index out of bounds).
- Count `P₀ = 0`, or subarrays starting at position 1 are missed.
- The answer reaches `n(n + 1)/2 ≈ 2·10¹⁰`: 64-bit.
