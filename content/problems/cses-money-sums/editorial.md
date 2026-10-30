## Approach

Subset sums. Let `can[s]` say whether some selection of the coins processed so far adds up to `s`; at the start
only `can[0]` is true. For each coin `x`, set `can[s] |= can[s − x]` for `s` from the total **down** to `x`, so
every coin is used at most once. Finally print every `s ≥ 1` with `can[s]` true.

## Complexity

Time `O(n·S)` with `S = Σ xᵢ ≤ 10⁵`: at most 10⁷ steps, or 64 times fewer with a bitset. Space `O(S)`.

## Pitfalls

- Going upwards over `s` reuses the same coin.
- Do not print `0`: the empty selection does not count.
- Listing all `2ⁿ` selections is hopeless for `n = 100`.
