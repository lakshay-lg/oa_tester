## Approach

Let the people board one at a time, filling the current ride until the next person does not fit, then starting a
new ride. Every grouping arises this way from a suitable order, so it is enough to find the best order.

For a set `S` of people already handled, let `best[S]` be the smallest pair `(rides, last)` in lexicographic
order: the number of rides started and the weight in the current ride. Starting from `best[∅] = (1, 0)`, adding
a person `p` outside `S` gives `(rides, last + wₚ)` if `last + wₚ ≤ x`, and `(rides + 1, wₚ)` otherwise.

Keeping only the smallest pair loses nothing. Fewer rides is better even with a fuller current ride, because
opening a new ride costs only the one ride saved. With equal rides, a lighter current ride leaves more room.
The answer is the ride count of `best[everyone]`.

## Complexity

Time `O(2ⁿ·n)`, about 2·10⁷ steps. Space `O(2ⁿ)`.

## Pitfalls

- Weights reach 10⁹, so `last + wₚ` can pass the 32-bit range: use 64-bit.
- Pairing heavy with light people (as in Ferris Wheel) only works when a ride holds at most two people.
- Trying every order is `20!`.
