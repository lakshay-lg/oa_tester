There are `n` cities and `m` one-way flights with prices. You want the cheapest route from city `1` to city `n`,
and you have one coupon: it halves the price of a single flight of your choice, rounding down, so a flight of
price `c` costs `⌊c/2⌋` with it. The coupon can be used only once.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: three integers `a`, `b` and `c`: a flight from city `a` to city `b` with price `c`.

City `n` can be reached from city `1`.

## Output

One integer: the price of the cheapest route.

## Constraints

- `2 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
