## Approach

Binary lifting. Let `up[j][v]` be the planet reached from `v` after `2ʲ` teleports: `up[0][v] = tᵥ` and
`up[j][v] = up[j − 1][up[j − 1][v]]`. Thirty levels are enough because `k < 2³⁰`.

To answer `(x, k)`, go through the bits of `k`: for every set bit `j`, replace `x` with `up[j][x]`. The jumps
commute, so the order of the bits does not matter.

The reference answers all questions together, one bit at a time: for `j = 0 … 29`, it moves every question whose
`k` has bit `j` set by one jump of `2ʲ`, then squares the jump table. Only one level is ever stored, and each
level is a small array that stays in the cache, which makes it several times faster than a full table.

## Complexity

Time `O((n + q) log k)`. Space `O(n log k)` with the full table (30 × 2·10⁵ integers, 24 MB), or `O(n + q)` level
by level.

## Pitfalls

- `k = 0` stays on `x`.
- Simulating `k` steps per query is up to 2·10¹⁴ steps.
- Store the table as `up[level][planet]` so each level is a contiguous array.
