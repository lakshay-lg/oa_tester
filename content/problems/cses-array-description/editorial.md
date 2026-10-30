## Approach

Let `ways[v]` be the number of valid prefixes that end with value `v`. For the first position it is 1 for every
allowed `v` (all of `1 … m` if unknown, only `x₁` if known). Moving to the next position:

`next[v] = ways[v − 1] + ways[v] + ways[v + 1]` (values outside `1 … m` count 0),

then set `next[v] = 0` for every `v` that the description rules out. The answer is the sum of `ways` after the
last position.

## Complexity

Time `O(n·m)`, about 3·10⁷ steps. Space `O(m)`.

## Pitfalls

- Known values too far apart (like `1 0 4`) make the answer 0; the DP handles this without special cases.
- Reduce modulo 10⁹ + 7 after each sum of three counts.
