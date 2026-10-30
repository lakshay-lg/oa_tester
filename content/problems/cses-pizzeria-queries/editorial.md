## Approach

Remove the absolute value by splitting on the side of the pizzeria:

- from `a ≤ k`: `p_a + (k − a) = (p_a − a) + k`,
- from `a ≥ k`: `p_a + (a − k) = (p_a + a) − k`.

Keep two segment trees of minimums, over `p_a − a` and over `p_a + a`. A price change updates one leaf in
each. A question is `min(min of the first tree over 1 … k + k, min of the second over k … n − k)`.

## Complexity

Time `O(n + q log n)`, space `O(n)`.

## Pitfalls

- Building `k` belongs to both sides; that is fine, both formulas give `p_k` there.
- Prices reach `10⁹` and the delivery adds up to `2·10⁵`; `int` still holds every value, but only just.
