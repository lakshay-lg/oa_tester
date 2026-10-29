## What it is really asking

Only parity matters, so think of each number as 1 if odd and 0 if even. Then you are counting subarrays whose sum is exactly `k`: the classic "count subarrays with sum k" pattern, done with prefix sums.

## Approach

1. Keep `odds` = number of odd values seen so far (a prefix count).
2. A subarray ending at the current position has exactly `k` odds when it starts right after a prefix that had `odds − k` odds.
3. Keep `seen[c]` = how many prefixes had exactly `c` odds (starting with `seen[0] = 1` for the empty prefix), and add `seen[odds − k]` at each step.

## Complexity

Time `O(n)`, space `O(n)`. An array works instead of a hash map because the count of odds is at most `n`.

## Pitfalls

- No length line. Read `k`, then keep reading with `while (cin >> x)` until input ends (in Python, read everything and split).
- A plain sliding window on "exactly k" is tricky because of the even numbers on both sides. Either use prefix counts, or compute `atMost(k) − atMost(k−1)`.
- Use `long long` for the answer to be safe.
