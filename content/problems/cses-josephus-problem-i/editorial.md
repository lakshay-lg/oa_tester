## Approach

Put `1 … n` in a queue. While it is not empty: take the front child and push them to the back (skipped), then
pop the new front child and print them (removed). With one child left, skipping puts the same child back at the
front, so they are removed next.

Every step is one push and two pops, and every step removes one child, so there are exactly `n` steps and about
`3n` queue operations in total.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- Erasing from the middle of a `vector` after each step is `O(n²)` in the worst case.
- The first child removed is child 2, not child 1.
