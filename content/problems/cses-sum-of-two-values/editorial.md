## Approach

Scan the array once with a map from value to position. At position `i` with value `a`, look up `x − a`: if it
was seen at position `j`, print `j` and `i`. Otherwise record `a → i` and continue.

The alternative is to sort `(value, position)` pairs and close in with two pointers: if the pair sums too low,
move the left pointer right; too high, move the right pointer left.

## Complexity

Time `O(n log n)` with `map` or sorting (`O(n)` average with a hash map). Space `O(n)`.

## Pitfalls

- The two positions must differ: when `x = 2a`, a single copy of `a` is not an answer. Looking up before
  inserting handles this automatically.
- Positions are 1-based, and after sorting you need the original positions, so sort pairs, not bare values.
- `aᵢ + aⱼ` reaches 2·10⁹, past the 32-bit range: compare `x − a` instead, or use 64-bit sums.
