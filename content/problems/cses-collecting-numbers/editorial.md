## Approach

A round that has just collected `v − 1` continues to the right, so it also collects `v` exactly when `v` is
to the right of `v − 1`. Otherwise a new round is needed for `v`.

Store `pos[v]` for each value. The answer is `1 + #{v ∈ 2…n : pos[v] < pos[v − 1]}`.

## Complexity

Time `O(n)`, space `O(n)`.

## Pitfalls

- Simulating the rounds directly is `O(n²)` when the array is reversed (n rounds of n steps).
