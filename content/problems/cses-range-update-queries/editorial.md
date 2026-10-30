## Approach

Turn range additions into point additions with a difference array `d`: adding `u` to `a … b` is
`d[a] += u` and `d[b + 1] −= u`. The total added to position `k` is then the prefix sum `d₁ + … + d_k`.

Keep `d` in a Fenwick tree (point add, prefix sum, both `O(log n)`), and answer `xₖ + prefix(k)`.

## Complexity

Time `O((n + q) log n)`, space `O(n)`.

## Pitfalls

- A value can grow to `10⁹ + 2·10⁵ · 10⁹`: 64-bit.
- When `b = n` there is no position `b + 1`; skip that half of the update (the Fenwick loop simply does
  nothing for an index above `n`).
