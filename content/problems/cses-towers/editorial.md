## Approach

Only the top cube of each tower matters. Keep the tops in a `multiset`. For cube `k`:

- `it = tops.upper_bound(k)` is the smallest top strictly greater than `k`.
- If it exists, the cube goes there: erase that top and insert `k`.
- Otherwise start a new tower: insert `k`.

Choosing the smallest suitable top is safe by an exchange argument: any other choice leaves a smaller set of
available tops for later cubes.

This is the patience-sorting idea: the number of towers equals the length of the longest non-decreasing
subsequence.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Strictly larger: equal cubes cannot be stacked, so use `upper_bound`, not `lower_bound`.
- Scanning all towers for each cube is `O(n²)` when the towers multiply (an increasing input makes n of them).
