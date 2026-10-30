There are `n` cities and `m` one-way flights, each with a length. Find the length of the shortest route from city
`1` to every city.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: three integers `a`, `b` and `c`: a flight from city `a` to city `b` of length `c`.

Every city can be reached from city 1. There may be several flights between the same two cities.

## Output

`n` integers: the shortest route lengths from city 1 to cities `1, 2, …, n`.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
