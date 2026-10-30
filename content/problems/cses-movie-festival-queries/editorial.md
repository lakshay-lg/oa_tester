## Approach

For one visit, the greedy is optimal: from the current time, watch the movie that starts no earlier and
ends first, then repeat from its end. Make it fast:

1. `first[t]`: among movies starting at time `t` or later, the one that ends first. Fill it by time, then
   take suffix minimums from `10⁶` down to 1 (`T = 10⁶` steps).
2. The greedy after movie `m` picks `first[end of m]`. Binary lifting over movies: `up[0][m] = first[end_m]`
   (or a sentinel whose end is infinite), `up[j][m] = up[j−1][up[j−1][m]]`.
3. For a visit `(a, b)`: the first movie is `first[a]`; if there is none or it ends after `b`, the answer is
   0. Otherwise count 1 and take every jump of `2ʲ` picks (largest first) whose target still ends by `b`.

## Complexity

Time `O(T + (n + q) log n)` with `T = 10⁶`, space `O(T + n log n)`.

## Pitfalls

- Movies may share endpoints: "ends no later than the next starts" uses `≤`.
- Simulating the greedy one movie at a time is `O(n)` per visit when movies are short.
