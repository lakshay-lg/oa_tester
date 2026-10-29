## Approach

If a subarray has no repeats, neither does any shorter subarray inside it. So for each right end `i` the valid
left ends are `left(i) … i`, and `left(i)` only moves forward as `i` grows.

Keep `last[v]`, the latest position of value `v`. At position `i`: `left = max(left, last[x[i]] + 1)`, then add
`i − left + 1` to the answer and set `last[x[i]] = i`.

## Complexity

Time `O(n log n)` with `map` (`O(n)` average with a hash map). Space `O(n)`.

## Pitfalls

- `left` must never move backwards: take the maximum with its current value.
- The count reaches `n(n + 1)/2 ≈ 2·10¹⁰`: use 64-bit integers.
