## Approach

Let `end[i]` be the number of increasing subsequences whose last element is at position `i`: `xᵢ` alone, or `xᵢ`
appended to one that ends at an earlier position `j` with `xⱼ < xᵢ`:

`end[i] = 1 + Σ end[j]` over `j < i` with `xⱼ < xᵢ`.

Going left to right, that sum runs over the values below `xᵢ` among the elements seen so far. Compress the values
to ranks and keep a Fenwick tree over ranks: query the prefix sum strictly below the rank of `xᵢ`, then add
`end[i]` at that rank. The answer is `Σ end[i]` modulo 10⁹ + 7.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Strictly increasing: query the ranks strictly below `xᵢ`, so that equal values do not extend each other.
- Equal values at different positions are still different subsequences of length 1.
- The O(n²) DP takes 2·10¹⁰ steps at the maximum.
