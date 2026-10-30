There are `n` cities and `m` two-way roads, each with a length. Answer `q` questions: what is the length of the
shortest route between cities `a` and `b`?

## Input

- Line 1: integers `n`, `m` and `q`.
- Next `m` lines: three integers `a`, `b` and `c`: a road between cities `a` and `b` of length `c`.
- Next `q` lines: two integers `a` and `b`: a question.

There may be several roads between the same two cities.

## Output

For each question, the length of the shortest route, or `-1` if there is no route.

## Constraints

- `1 ≤ n ≤ 500`
- `1 ≤ m ≤ n²`
- `1 ≤ q ≤ 10⁵`
- `1 ≤ a, b ≤ n`
- `1 ≤ c ≤ 10⁹`
