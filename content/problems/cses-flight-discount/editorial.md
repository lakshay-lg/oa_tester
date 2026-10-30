## Approach

Add one bit to the state: `(city, used)`, where `used` says whether the coupon is spent. A flight `v → u` of
price `c` gives the moves

- `(v, 0) → (u, 0)` for `c`, and `(v, 0) → (u, 1)` for `⌊c/2⌋`;
- `(v, 1) → (u, 1)` for `c`.

All prices are non-negative, so Dijkstra from `(1, 0)` works on these `2n` states. The answer is the distance
to `(n, 1)`: using the coupon never makes a route more expensive.

(Another way: Dijkstra from 1, Dijkstra to `n` on the reversed flights, then the best over all flights
`a → b` of `from1[a] + ⌊c/2⌋ + toN[b]`.)

## Complexity

Time `O((n + m) log n)`, space `O(n + m)`.

## Pitfalls

- Halving the most expensive flight of the cheapest route without the coupon is not always optimal.
- Prices add up to 10¹⁴: 64-bit integers.
