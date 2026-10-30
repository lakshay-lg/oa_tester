## Approach

With prefix sums `P₀ = 0, Pᵢ = x₁ + … + xᵢ`, the subarray `xⱼ₊₁ … xᵢ` has length `i − j` and sum `Pᵢ − Pⱼ`.
For each end `i ≥ a` the allowed starts are `j` from `max(0, i − b)` to `i − a`, and the best one has the
smallest `Pⱼ`.

As `i` grows that range slides right, so a sliding-window minimum handles it in `O(1)` amortized time:

- when `j = i − a` becomes allowed, pop indices from the back of a deque while their `P` is `≥ Pⱼ`, then push
  `j`;
- pop indices `< i − b` from the front;
- the front now has the smallest `P`: the candidate is `Pᵢ − P_front`.

A multiset of the allowed `Pⱼ` also works, in `O(n log n)`.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- All values can be negative, and a subarray of length at least `a` must be taken: start the answer at `−∞`,
  not 0.
- Prefix sums reach 2·10¹⁴ in absolute value: 64-bit.
- Trying every allowed length for every end is `O(n·(b − a))`, up to 4·10¹⁰.
