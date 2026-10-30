## Approach

`ways[s]` counts the sequences with total `s`. The last coin is some `c ≤ s`, and before it comes any sequence
with total `s − c`, so

`ways[s] = Σ ways[s − c]` over the coins `c ≤ s`, with `ways[0] = 1` (the empty sequence).

Compute `s = 1 … x` in order.

## Complexity

Time `O(n·x)`, up to 10⁸ additions. Space `O(x)`.

## Pitfalls

- With the sum loop inside the coin loop you count unordered combinations instead (Coin Combinations II).
- Reduce after every addition, or accumulate in 64 bits: a sum of up to 100 values below 10⁹ + 7 overflows a
  32-bit `int`.
