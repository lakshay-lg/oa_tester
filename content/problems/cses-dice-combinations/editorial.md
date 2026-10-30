## Approach

Let `ways[s]` be the number of throw sequences with total `s`. The last throw shows some `d` from 1 to 6, and the
throws before it form a sequence with total `s − d`, so

`ways[s] = ways[s − 1] + ways[s − 2] + … + ways[s − 6]`

where terms with a negative index are 0, and `ways[0] = 1` counts the empty sequence. Fill `ways[1] … ways[n]`
in increasing order.

## Complexity

Time `O(n)`, six additions per value. Space `O(n)`, or `O(1)` keeping only the last six values.

## Pitfalls

- Reduce modulo 10⁹ + 7 as you go: the true counts grow roughly like 2ⁿ.
- Plain recursion that does not remember its results takes exponential time.
