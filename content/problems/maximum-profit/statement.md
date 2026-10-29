A shop owner has `n` items, numbered 1 to `n`. Item `i` has a category `category[i]` and a selling price `price[i]`. Items are sold one at a time, in an order you choose.

Selling an item earns `price[i] × (number of distinct categories sold so far, including this item)`.

Return the maximum total profit over all selling orders.

## Constraints

- `1 ≤ n ≤ 10⁵`
- `1 ≤ category[i] ≤ 10⁹`
- `1 ≤ price[i] ≤ 10⁹`
