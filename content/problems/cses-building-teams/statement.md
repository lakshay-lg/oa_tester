A class has `n` pupils and `m` friendships between them. Split the pupils into two teams so that no two friends
are in the same team. The teams may have any sizes, and one of them may even be empty.

## Input

- Line 1: integers `n` and `m`.
- Next `m` lines: two integers `a` and `b`: pupils `a` and `b` are friends.

Nobody is their own friend, and every friendship is listed once.

## Output

`n` numbers, each `1` or `2`: the team of every pupil in order. Any valid split is accepted. If no split exists,
print `IMPOSSIBLE`.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ m ≤ 2·10⁵`
- `1 ≤ a, b ≤ n`
