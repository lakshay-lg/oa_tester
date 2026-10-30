## Approach

Kahn's algorithm. Count, for every course, how many requirements point to it. Put all courses with count 0 in a
queue. Repeatedly take a course from the queue, append it to the order, and for every requirement `course → b`,
decrease `b`'s count; when it reaches 0, `b` joins the queue.

If all `n` courses are taken, the order is valid. Otherwise the remaining courses all wait on each other through a
cycle: print `IMPOSSIBLE`.

(A DFS that outputs courses in reverse finishing order works too, with cycle detection by colours.)

## Complexity

Time `O(n + m)`, space `O(n + m)`.

## Pitfalls

- Duplicate requirements are possible: count every occurrence in the in-degree, or none.
- A requirement "a before a" is a cycle by itself.
