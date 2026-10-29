## Approach

Sliding window. Keep the window `[left, i]` free of repeats and a map `last[id]` with the latest position of each id.

At song `i` with id `k`: if `last[k] ≥ left`, the song is already in the window, so set `left = last[k] + 1`.
Then update `last[k] = i` and the answer with `i − left + 1`.

## Complexity

Time `O(n log n)` with `map` (`O(n)` average with a hash map). Space `O(n)`.

## Pitfalls

- Only move `left` forward: an old occurrence that is already outside the window must not pull it back.
- Checking every window is `O(n²)`.
