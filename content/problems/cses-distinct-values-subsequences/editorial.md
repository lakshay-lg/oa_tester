## Approach

Order is fixed by the positions, so a valid subsequence is just a set of positions with no value repeated.
Decide value by value: a value occurring `c` times can be left out or taken at one of its `c` positions, `c + 1`
options, independently of the other values.

The answer is `Π (c + 1) − 1` over the distinct values (minus the empty choice), modulo 10⁹ + 7. Count
occurrences by sorting or with a map.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Reduce modulo 10⁹ + 7 after every multiplication, in 64-bit arithmetic.
- Subtract 1 at the end and fix the sign: `(prod − 1 + MOD) % MOD`.
- With all values distinct the answer is `2ⁿ − 1`: enumerating subsets is hopeless.
