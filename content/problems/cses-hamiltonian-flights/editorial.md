## Approach

Dynamic programming over subsets. Let `ways[S][v]` be the number of routes that start at city 1, visit exactly the
cities of the set `S`, and end at `v`. Start with `ways[{1}][1] = 1`. Going through the sets in increasing order
(as bitmasks), extend every route with each flight `v → u` to a city `u` outside `S`:
`ways[S ∪ {u}][u] += ways[S][v]`.

A route must end at `n`, so any set that already contains `n` (other than the set of all cities) is a dead end:
skip it. That halves the work. The answer is `ways[all cities][n]`.

## Complexity

Time `O(2ⁿ·m)` in the worst case (about 10⁸ simple steps for `n = 20`), space `O(2ⁿ·n)`: 80 MB of `int`.

## Pitfalls

- Only sets containing city 1 are reachable: iterate over odd bitmasks.
- Parallel flights each count, so keep them in the adjacency lists (or multiply by their number).
- Use `int` and subtract the modulus instead of `%` with 64-bit values; the table is large.
