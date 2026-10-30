## Approach

Run Dijkstra from city 1 and carry three more values per city:

- `count[v]`: the number of cheapest routes to `v` (modulo 10⁹ + 7);
- `fewest[v]` and `most[v]`: the fewest and most flights on a cheapest route to `v`.

Start with `count[1] = 1`, `fewest[1] = most[1] = 0`. When a city `v` is finalized (popped with its true
distance), relax every flight `v → u` of price `c`:

- `dist[v] + c < dist[u]`: a new best price. Set `count[u] = count[v]`, `fewest[u] = fewest[v] + 1`,
  `most[u] = most[v] + 1`.
- `dist[v] + c = dist[u]`: another cheapest way. Add `count[v]` to `count[u]`, and update `fewest[u]` and
  `most[u]` with `fewest[v] + 1` and `most[v] + 1`.

Prices are positive, so every predecessor of `u` on a cheapest route has a smaller distance and is finalized
before `u`: when `u` is popped, its values are complete.

## Complexity

Time `O((n + m) log n)`, space `O(n + m)`.

## Pitfalls

- Relax only from finalized cities (skip outdated queue entries), or counts get added twice.
- Prices reach 10¹⁴: 64-bit.
- Parallel flights with the same price are different routes.
