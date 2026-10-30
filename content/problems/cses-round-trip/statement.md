Byteland has `n` cities and `m` two-way roads. Plan a round trip: it starts in some city, visits **two or more
other cities** along roads, and returns to the start. No city may appear twice, except the start at the end.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a road between cities `a` and `b`.

No road joins a city to itself, and no two roads join the same pair of cities.

## Output

First the number `k` of cities on the trip, counting the start twice, then those `k` cities in order. Any valid
trip is accepted. If there is none, print `IMPOSSIBLE`.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
