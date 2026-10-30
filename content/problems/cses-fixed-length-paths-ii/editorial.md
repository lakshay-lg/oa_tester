## Approach

Centroid decomposition, as in Fixed-Length Paths I, with a different count at each centroid `c`. Let
`f(L, x)` be the number of pairs in a list of distances `L` whose sum is at most `x`; on a sorted list it is a
two-pointer sweep (`i` from the left, `j` from the right: when `L[i] + L[j] ≤ x`, all of `i + 1 … j` pair with
`i`).

- `A`: distances from `c` to every node of the component (including `c` itself, at 0). A BFS from `c` lists
  them already sorted.
- `Bᵤ`: for each neighbour `u`, the distances from `c` to the nodes of `u`'s part (a BFS from `u`, starting at
  distance 1, again sorted).

Paths through `c` with at most `x` edges number `f(A, x) − Σᵤ f(Bᵤ, x)` (pairs inside one part do not pass
through `c`). Add this for `x = k₂` and subtract it for `x = k₁ − 1`, then recurse into the parts.

A Fenwick tree over distances is the other common way to count the pairs, at `O(n log² n)`.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- The answer reaches about `n²/2 = 2·10¹⁰`: 64-bit.
- Use `k₁ − 1` (not `k₁`) for the subtracted count, or paths of exactly `k₁` edges disappear.
