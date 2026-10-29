There are `n` concert tickets, each with a price. Then `m` customers arrive one by one. Each customer names the
most they are willing to pay and buys the **most expensive remaining ticket whose price does not exceed it**.
A sold ticket is gone.

For every customer, report the price they pay, or `-1` if no remaining ticket is cheap enough.

## Input

- Line 1: integers `n` and `m`.
- Line 2: `n` integers `h₁ … hₙ`, the ticket prices.
- Line 3: `m` integers `t₁ … tₘ`, each customer's maximum price, in order of arrival.

## Output

`m` lines: the price each customer pays, or `-1`.

## Constraints

- `1 ≤ n, m ≤ 2·10⁵`
- `1 ≤ hᵢ, tⱼ ≤ 10⁹`
