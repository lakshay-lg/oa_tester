## Approach

All connections have the same cost, so a breadth-first search from computer 1 visits the computers in order of
distance. When a computer is reached for the first time, remember where it was reached from. If `n` is never
reached, print `IMPOSSIBLE`; otherwise follow the remembered links from `n` back to 1 and print them reversed.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Depth-first search finds a route, but not a shortest one.
- `k` counts computers, which is one more than the number of connections used.
