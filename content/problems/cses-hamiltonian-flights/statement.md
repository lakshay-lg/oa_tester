There are `n` cities and `m` one-way flights. Count the routes from city `1` to city `n` that visit **every city
exactly once**. Routes using different flights are different, even between the same cities.

Print the count modulo `10⁹ + 7`.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a flight from city `a` to city `b`.

## Output

One integer: the number of routes modulo `10⁹ + 7`.

## Constraints

- `2 ≤ n ≤ 20`
- `1 ≤ m ≤ n²`
- `1 ≤ a, b ≤ n`
