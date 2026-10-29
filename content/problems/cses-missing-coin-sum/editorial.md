## Approach

Sort the coins and keep `s`, the smallest sum not yet known to be reachable, starting at `s = 1` (every sum
below `s` can be made).

For the next coin `c`:

- If `c ≤ s`: every sum in `1 … s − 1` was reachable, and adding `c` to those reaches `c … s + c − 1`, so now
  every sum below `s + c` is reachable: `s += c`.
- If `c > s`: all remaining coins are at least `c > s`, and the smaller ones sum to `s − 1`, so `s` can never be
  made. Stop.

The answer is `s`.

## Complexity

Time `O(n log n)` for sorting. Extra space `O(1)`.

## Pitfalls

- A subset-sum table is out of the question: sums reach 2·10¹⁴.
- `s` grows to the total of all coins plus one: use 64-bit integers.
- Without a coin of value 1 the answer is 1.
