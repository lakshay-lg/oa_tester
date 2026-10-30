## Approach

Sort the values together with their original positions. For each `i`, look for two values after it that add up
to `x − aᵢ`: start with `j = i + 1` and `k = n − 1`; if `aᵢ + aⱼ + aₖ` is too small, increase `j`; if it is too
big, decrease `k`; stop when they meet.

The pointers never skip an answer: when the sum is too small, `aⱼ` with the largest value still available is
too small, so `j` is not part of any answer for this `i`; symmetrically for `k` when the sum is too big.

## Complexity

Time `O(n²)`, about 1.25·10⁷ steps at `n = 5000`. Space `O(n)`.

## Pitfalls

- The sum of three values reaches 3·10⁹: use 64-bit arithmetic.
- Print the original positions, not the indices after sorting.
- Trying all triples is `O(n³)`, about 2·10¹⁰ at the maximum.
