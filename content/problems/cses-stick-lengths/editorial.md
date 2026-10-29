## Approach

The cost of target length `L` is `Σ |pᵢ − L|`. Moving `L` one unit to the right changes the cost by
(number of sticks ≤ L) − (number of sticks > L). That is negative until `L` passes the middle of the sorted
lengths and positive after it, so the minimum is at a **median**.

Sort, take `med = p[n / 2]`, and sum `|pᵢ − med|`.

## Complexity

Time `O(n log n)` for sorting (`nth_element` makes it `O(n)`). Extra space `O(1)`.

## Pitfalls

- The mean is not the answer: for 1, 1, 10 the mean 4 costs 12, the median 1 costs 9.
- The total reaches 2·10⁵ · 10⁹: use 64-bit integers.
