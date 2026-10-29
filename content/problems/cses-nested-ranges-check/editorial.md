## Approach

Sort the indices by `x` ascending and, on ties, by `y` descending. In this order every range that could
contain range `i` (left end ≤ `xᵢ`, and longer when the left ends are equal) comes before it.

- **Contained:** sweep forward keeping the maximum `y` seen. Range `i` is contained iff that maximum is `≥ yᵢ`.
- **Contains:** sweep backward keeping the minimum `y` seen. Range `i` contains another iff that minimum is
  `≤ yᵢ`.

## Complexity

Time `O(n log n)` for the sort, space `O(n)`.

## Pitfalls

- The tie-break on equal `x` (longer first) matters: with `[1, 6]` and `[1, 4]`, the longer range must come
  first so that `[1, 4]` sees it.
- Compare with `≥` / `≤`: equal ends still count as containment, since ranges themselves are distinct.
- Checking all pairs is `O(n²)`.
