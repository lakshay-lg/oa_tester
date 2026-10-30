There are `n` cities and `m` one-way flights with prices. Find the prices of the `k` **cheapest routes** from city
`1` to city `n`. A route may visit the same city several times, and two routes are different if they use
different sequences of flights, even when their prices are equal.

## Input

- Line 1: integers `n`, `m` and `k`.
- Next `m` lines: three integers `a`, `b` and `c`: a flight from city `a` to city `b` with price `c`.

There are at least `k` different routes from city 1 to city n.

## Output

`k` integers: the prices of the `k` cheapest routes, in increasing order.

## Constraints

- `2 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
- `1 ≤ k ≤ 10`
