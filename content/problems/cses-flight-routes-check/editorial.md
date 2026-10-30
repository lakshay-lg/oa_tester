## Approach

All cities reach each other exactly when city 1 reaches every city and every city reaches city 1: then any `a`
can go through city 1 to any `b`. Run a search (BFS or DFS) from city 1 on the flights; a city `v` it misses gives
the answer `1 v`. Then run a search from city 1 on the reversed flights; a missed city `v` cannot reach city 1,
giving `v 1`. If both searches reach everything, print `YES`.

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Checking only that city 1 reaches everyone is not enough: the flights are one-way.
- A recursive DFS goes as deep as the longest route it follows; this site's tests keep that short, the reference
  uses an explicit stack.
