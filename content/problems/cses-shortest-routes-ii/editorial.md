## Approach

With only 500 cities, precompute every distance with Floyd–Warshall. Start with `d[i][i] = 0`, `d[a][b]` the
shortest road between `a` and `b`, and infinity elsewhere. Then for `k = 1 … n`, for every pair `(i, j)`:
`d[i][j] = min(d[i][j], d[i][k] + d[k][j])`. After round `k`, `d[i][j]` is the shortest route that uses only
cities `1 … k` in between. Each question is then one table lookup.

## Complexity

Time `O(n³ + q)`, about 1.25·10⁸ steps. Space `O(n²)`.

## Pitfalls

- Several roads may join the same two cities: keep the shortest.
- Pick an infinity such that infinity + infinity does not overflow a 64-bit integer (for example `LLONG_MAX / 4`).
- The loop over `k` must be the outermost one.
- Running Dijkstra for each of 10⁵ questions is too slow.
