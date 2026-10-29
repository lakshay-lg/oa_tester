## What it is really asking

A palindrome needs `data[i] == data[n−1−i]` for every mirror pair. Look only at the pairs that disagree: each one says "these two values must end up as the same value". Because an operation renames a value everywhere at once, the question becomes how many renames it takes to make every forced-equal group of values collapse into one value.

## Approach

1. Treat each distinct value as a node. For every mirror pair `(data[i], data[n−1−i])` with different values, add an edge between them.
2. A connected component with `k` distinct values needs exactly `k − 1` operations. Each rename merges one value into another, so it lowers the number of distinct values in the component by at most one, and `k − 1` renames are enough to make them all equal.
3. The answer is the sum of `k − 1` over components, which is simply the number of union-find merges that actually join two different sets.

## Complexity

Time `O(n log n)` for compressing values (or expected `O(n)` with a hash map), space `O(n)`.

## Pitfalls

- Values go up to 10⁹, so you cannot index an array by value directly. Compress or use a hash map.
- Counting mismatched pairs is wrong. In `[1, 2, 1, 2]` there are two mismatched pairs but one rename fixes both, and chains like 1–2, 2–3 share work.
