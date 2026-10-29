## Approach

Process the customers by arrival day, keeping the rooms in use in a min-heap of `(departure, room)`:

- If the heap's earliest departure is **before** the arrival (`dep < a`), that guest has left: reuse the room
  (pop it, push the new departure with the same room).
- Otherwise every room is still occupied on day `a`: open room `k + 1`.

A new room is opened only when all current rooms are occupied on the arrival day, so `k` equals the largest
number of customers present on one day, which is a lower bound. The greedy therefore uses the minimum.

## Complexity

Time `O(n log n)`, space `O(n)`.

## Pitfalls

- Days are inclusive: a customer leaving on day 4 and another arriving on day 4 need different rooms. Compare
  with `<`, not `≤`.
- Remember the original order: sort indices (or pairs with the index), then print rooms in input order.
- Checking every room for each customer is `O(n·k)`, which is `O(n²)` in the worst case.
