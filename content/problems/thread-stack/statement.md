There are `n` segments, each running a thread. Segment `i` has a maximum stack size `threadSize[i]` for `0 ≤ i < n`.

A segment `i` is **special** if `threadSize[i−1] < threadSize[i] > threadSize[i+1]`, that is, it is strictly bigger than both neighbours. The first and last segments can never be special.

You may pick any index `i` and any integer `0 ≤ x ≤ 10¹⁸` and increase `threadSize[i]` by `x`, as often as you want. First maximise the number of special segments; among all ways to reach that maximum, return the minimum total increase.

## Constraints

- `3 ≤ n ≤ 2·10⁵`
- `1 ≤ threadSize[i] ≤ 10⁹`
