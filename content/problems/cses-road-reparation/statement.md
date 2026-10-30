There are `n` cities and `m` two-way roads, all in too poor a condition to use. Repairing road `i` costs `cᵢ`.
Repair a set of roads so that every city can reach every other city, as cheaply as possible.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: three integers `a`, `b` and `c`: a road between cities `a` and `b` that costs `c` to repair.

No road joins a city to itself, and no two roads join the same pair of cities.

## Output

One integer: the minimum total cost, or `IMPOSSIBLE` if the cities cannot all be connected.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
