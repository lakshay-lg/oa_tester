You travel by plane from city `1` to city `n`. There are `n` cities and `m` one-way flights with prices. Answer four
questions:

1. What is the minimum price of a route?
2. How many routes have that minimum price? (modulo `10⁹ + 7`)
3. What is the fewest number of flights on a minimum-price route?
4. What is the largest number of flights on a minimum-price route?

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: three integers `a`, `b` and `c`: a flight from city `a` to city `b` with price `c`.

City `n` can be reached from city `1`. Routes using different flights are different, even between the same cities.

## Output

Four integers: the answers to the four questions.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
