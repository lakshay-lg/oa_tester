A family of `n` people orders one pizza, choosing among `m` possible toppings. Each person makes **two wishes**,
each of the form "topping `x` is good" (`+ x`) or "topping `x` is bad" (`- x`). A wish comes true if a good topping
is on the pizza, or a bad topping is not.

Choose the toppings so that **at least one** wish of every person comes true.

## Input

- Line 1: integers `n` and `m`: the number of people and toppings.
- Next `n` lines: two wishes, each a sign (`+` or `-`) and a topping number, like `+ 1 - 3`.

## Output

`m` symbols separated by spaces: `+` if the topping is on the pizza, `-` if not. Any valid choice is accepted. If
no choice works, print `IMPOSSIBLE`.

## Constraints

- `1 ≤ n, m ≤ 10⁵`
- `1 ≤ x ≤ m`
