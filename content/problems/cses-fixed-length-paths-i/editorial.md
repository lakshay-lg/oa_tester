## Approach

Centroid decomposition. Take a centroid `c` of the current component (every part left after removing it has
at most half the nodes). Each path of the component either passes through `c` or stays inside one part, so:

1. Count paths through `c`. Keep `cnt[d]`, the number of nodes already processed at distance `d` from `c`,
   starting with `cnt[0] = 1` (the centroid itself). For each neighbour's part, list its nodes' distances
   first; each node at distance `d ≤ k` matches `cnt[k − d]` nodes; then add the part's distances to `cnt`.
   Processing parts one at a time keeps both ends of a counted path in different parts.
2. Mark `c` as removed and repeat in every part.

Every node is visited in `O(log n)` levels. Distances beyond `k` can be skipped. All of it works without
recursion: a stack of component roots, and BFS for sizes and distances.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- The answer reaches about `n²/2 = 2·10¹⁰`: 64-bit.
- Reset only the `cnt` entries you used, not the whole array, after each centroid.
