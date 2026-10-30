## Approach

Precompute prefix sums `P₀ = 0`, `Pᵢ = Pᵢ₋₁ + xᵢ`. The values at positions `a … b` add up to `P_b − P_{a−1}`,
one subtraction per question.

## Complexity

Time `O(n + q)`, space `O(n)`.

## Pitfalls

- Sums reach `2·10¹⁴`: 64-bit prefix sums.
- With `2·10⁵` lines of output, end lines with `"\n"`, not `endl` (which flushes every time).
