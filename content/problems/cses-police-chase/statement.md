A robber is heading from the bank at crossing `1` to the harbour at crossing `n`. The city has `n` crossings and
`m` two-way streets, and the police want to close as **few streets** as possible so that no route from the bank to
the harbour remains. Which streets should they close?

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: a street between crossings `a` and `b`.

No two streets join the same pair of crossings.

## Output

First the minimum number `k` of streets, then `k` lines with the two crossings of each street to close. Any valid
choice is accepted.

## Constraints

- `2 ≤ n ≤ 500`
- `1 ≤ m ≤ 1000`
- `1 ≤ a, b ≤ n`
