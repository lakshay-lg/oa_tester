## Approach

Compare the strings from the back. Let `n = |str1|`, `m = |str2|`.

- If `str1[n−1] == str2[m−1]`, some longest common subsequence ends with that character, so the answer is 1 plus the answer without both last characters.
- Otherwise the last character of `str1` or the last character of `str2` is not used, so the answer is the better of dropping one or the other.

That recursion has only `(n + 1)·(m + 1)` distinct states, so compute each once in a table. With `dp[i][j]` the LCS length of the prefixes `str1[0..i)` and `str2[0..j)`:

```
dp[i][j] = 0                                  if i == 0 or j == 0
dp[i][j] = dp[i-1][j-1] + 1                   if str1[i-1] == str2[j-1]
dp[i][j] = max(dp[i-1][j], dp[i][j-1])        otherwise
```

The answer is `dp[n][m]`. Row `i` only reads row `i − 1`, so two rows of length `m + 1` are enough.

For `"bdefg"` and `"bfg"` the matches `b`, `f`, `g` line up in order, giving 3.

## Complexity

Time `O(n·m)`, at most 10⁶ cells here. Space `O(m)` with two rows (iterate over the shorter string to get `O(min(n, m))`), or `O(n·m)` for the full table.

## Pitfalls

- **Plain recursion is exponential.** Without a table or memoisation the same `(i, j)` pairs are solved over and over; it times out long before length 1000.
- **Greedy matching fails.** Matching each character of `str1` with its first occurrence in `str2` can lock in a bad pair: for `"dabc"` and `"abcd"`, matching `d` first leaves nothing, but the answer is 3 (`"abc"`).
- **Subsequence, not substring.** Characters need not be contiguous: `"axbycz"` and `"abc"` have answer 3. The longest common *substring* is a different problem.
- **Recursion depth.** A memoised recursion can go `n + m` (2000) calls deep. In Python that is past the default limit of 1000, so raise it with `sys.setrecursionlimit` or fill the table iteratively.
