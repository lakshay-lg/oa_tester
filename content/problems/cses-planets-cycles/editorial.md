## Approach

Starting anywhere, you walk down to a cycle and then around it; the first repeated planet is the cycle planet where
you entered, reached again after one full lap. So the answer is `depth + length`: the distance to the cycle plus
the cycle's length.

Walk from every unvisited planet, marking planets as "on the current walk". If the walk meets a planet of the
current walk, a new cycle has closed: every planet on it gets the cycle's length. If it meets a planet finished
earlier, its answer is known. Then go back along the walk: `answer[x] = answer[t[x]] + 1` for the planets not on
the cycle.

## Complexity

Time `O(n)`: every planet is walked over once. Space `O(n)`.

## Pitfalls

- A planet that teleports to itself is a cycle of length 1: its answer is 1.
- Simulating from every planet separately is `O(n²)` on a long tail.
