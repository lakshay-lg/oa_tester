## Approach

`steps[v]` is the fewest steps from `v` to 0. Every move goes from `v` to `v − d` for a nonzero digit `d` of `v`,
a smaller number, so the table fills upwards:

`steps[0] = 0`, `steps[v] = 1 + min(steps[v − d])` over the nonzero digits `d` of `v`.

Every positive number has a nonzero digit, so 0 is always reachable.

## Complexity

Time `O(n log n)`: at most 7 digits per number. Space `O(n)`.

## Pitfalls

- Skip the digit 0: subtracting it does not change the number.
- Trying every sequence of choices is exponential; the table handles each number once.
