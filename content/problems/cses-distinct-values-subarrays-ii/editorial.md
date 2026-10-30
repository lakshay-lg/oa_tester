## Approach

Slide a window `[left, i]` with `cnt[v]`, the occurrences of `v` in the window, and `distinct`, the number of
values with a nonzero count. For each `i`: add `xᵢ` (if its count goes from 0 to 1, `distinct` grows); while
`distinct > k`, remove `x_left` (if its count drops to 0, `distinct` shrinks) and move `left` right. Every
subarray ending at `i` that starts in `[left, i]` is valid: add `i − left + 1`.

Values go up to 10⁹, so compress them to `0 … n − 1` first (or keep the counts in a hash map).

## Complexity

Time `O(n log n)` for the compression, then `O(n)` for the window. Space `O(n)`.

## Pitfalls

- The count reaches `n(n + 1)/2 ≈ 2·10¹⁰` (for example with `k = n`): 64-bit.
- `left` only moves forward; restarting it for every `i` is `O(n²)`.
