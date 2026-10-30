## Approach

Run Dijkstra with a priority queue of `(price, city)`, but let each city leave the queue up to `k` times instead of
once. Keep `count[v]`, the number of times `v` has been popped. When `(d, v)` is popped and `count[v] < k`,
increase `count[v]`; if `v = n`, record `d`. Then push `(d + c, u)` for every flight `v → u`. Stop after `k`
pops of city `n`.

The `j`-th pop of `v` is the `j`-th cheapest route to `v`: routes leave the queue in order of price, and every
route to `v` extends a route to its previous city. A route that extends something worse than the `k`-th
cheapest route to a city can never be among the `k` cheapest routes anywhere after it, so pops beyond `k`
are skipped.

## Complexity

Time `O(k·m log(k·m))`, space `O(k·m)`.

## Pitfalls

- Routes may revisit cities, so do not mark cities as visited after their first pop.
- Equal prices count as different routes: the example has two routes of price 4.
- Prices reach about 10¹⁴: 64-bit.
