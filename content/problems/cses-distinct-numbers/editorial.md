## Approach

Sort the values. Equal values become neighbours, so each distinct value starts exactly one run: count
the positions `i` where `i = 0` or `x[i] ≠ x[i−1]`. (`sort` + `unique` does the same in one line.)

## Complexity

Time `O(n log n)` for the sort, extra space `O(1)` beyond the array.

## Pitfalls

- Comparing every pair is `O(n²)`: 2·10¹⁰ steps at the maximum size.
- `unordered_set` is `O(n)` on average, but adversarial inputs can make it quadratic. Sorting (or a
  set with a randomised hash) is the safe choice on judges that test for it.
