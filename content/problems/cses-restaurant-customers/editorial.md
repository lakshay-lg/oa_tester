## Approach

Make `2n` events: `(a, +1)` for each arrival and `(b, −1)` for each departure. Sort them by time and sweep,
adding each event's value to a counter. The maximum the counter reaches is the answer. Because all times are
distinct, no two events share a time and there is no tie-breaking to worry about.

Equivalently: sort arrivals and departures separately and merge them with two pointers.

## Complexity

Time `O(n log n)` for the sort. Space `O(n)` for the events.

## Pitfalls

- Times go up to 10⁹, so an array indexed by time is out; sort the events instead.
- Checking every customer against every other is `O(n²)`.
