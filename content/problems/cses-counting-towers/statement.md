A tower is `2` units wide and `n` units tall, built from rectangular blocks whose sides are whole numbers. The
blocks fill the `2 × n` area exactly, with no gaps or overlaps, and a block can have any size that fits. How many
different towers of height `n` are there? Two towers differ when their blocks divide the area differently, so
mirror images count separately.

Each input has `t` heights to answer. Print every answer modulo `10⁹ + 7`.

## Input

- Line 1: the integer `t`, the number of tests.
- Next `t` lines: one integer `n` each.

## Output

For each test, one line with the number of towers modulo `10⁹ + 7`.

## Constraints

- `1 ≤ t ≤ 100`
- `1 ≤ n ≤ 10⁶`
