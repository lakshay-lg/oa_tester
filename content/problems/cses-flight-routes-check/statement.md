There are `n` cities and `m` one-way flights. Check whether you can travel from **any** city to **any** other city
using the flights.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a flight from city `a` to city `b`.

## Output

`YES` if every city can reach every other city. Otherwise `NO`, and on the next line two cities `a` and `b` such
that `b` cannot be reached from `a`. Any such pair is accepted.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
