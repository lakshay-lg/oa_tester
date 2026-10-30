There are `n` cities and `m` one-way flights. Plan a round trip that starts in some city, visits **one or more
other cities**, and returns to the start, following flight directions. No city may appear twice, except the
start at the end.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a flight from city `a` to city `b` (`a ≠ b`).

## Output

First the number `k` of cities on the trip, counting the start twice, then those `k` cities in order. Any valid
trip is accepted. If there is none, print `IMPOSSIBLE`.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
