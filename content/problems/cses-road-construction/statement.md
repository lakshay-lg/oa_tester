There are `n` cities and no roads at first. Every day one new two-way road is built, `m` days in a row. After each
day, report the number of **components** (groups of cities connected by roads, a lone city being a group of its
own) and the size of the largest component.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: the road built that day, between two different cities.

## Output

`m` lines, one per day: the number of components and the size of the largest one.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
