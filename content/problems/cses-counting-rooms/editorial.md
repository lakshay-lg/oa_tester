## Approach

Rooms are the connected components of the floor squares. Scan the squares in order; at each floor square that has
not been visited, count a new room and visit everything reachable from it with a breadth-first search, marking
squares as you go.

## Complexity

Time `O(n·m)`: every square is visited once. Space `O(n·m)`.

## Pitfalls

- A recursive flood fill on a large open map recurses up to 10⁶ levels deep. CSES allows that, but this browser
  judge overflows at roughly 10⁴ nested calls: use BFS or an explicit stack here.
- Mark a square when it is added to the queue, not when it is taken out, or the queue fills with copies.
